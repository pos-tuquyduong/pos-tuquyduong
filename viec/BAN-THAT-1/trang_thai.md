# BAN-THAT-1 — trạng thái

## Ảnh hưởng (rà trước và trong khi viết)
- ĐỔI: mọi câu đọc / ghi của `server/database.js` chọn kho qua `dbNay()`; bảng mới `pos_phien_test` (bước 136); cửa mới `/api/pos/ban-that`; tiêu đề `X-Kho` trong mọi lời gọi của quầy;
  trang mới Trạng thái quán, dải đầu màn; trạm in lấy lệnh kho thật trước, hết mới tới lệnh thử; bốn chỗ nhớ trong tiến trình tách theo kho (màn khách và PIN khách, nhịp đổi hộ, việc giao hằng ngày, áo dịp lễ).
- GIỮ NGUYÊN: không test thì mọi cửa chạy như trước (trang cũ chưa khai `X-Kho` vẫn bán được); `/api/kh`, hợp đồng, webhook tiền về, `/api/chimai`, sao lưu đêm, cách tính tiền, bill và tem.
- Song song: không PR nào khác đang mở đụng các tệp này.

## Cách giữ kho thật đứng yên
Lúc test, yêu cầu của quầy chạy trên tệp SQLite chép từ kho thật (đĩa tạm máy chủ, quyền 600). Bài thử băm TOÀN BỘ kho thật trước / sau khi gõ mọi cửa ghi.
Đơn App là đơn thật: trang test đọc được (chuông kêu) nhưng bấm làm thì phải mở phần đơn thật.

## Chỗ vá → đột biến
- Kho nào nhận câu ghi, trang khai kho: BV-GHI-KHO-THAT · BV-GIAO-DICH-KHO-THAT · BV-LECH-VAN-CHAY · BV-TAT-ROI-VAN-GHI · VS-CHAN-TRANG-CU · BV-TRANG-KHONG-KHAI · BV-BILL-NHO-DON-THU · BV-409-NAO-CUNG-DOI · BV-DOI-NHAN-TRUOC-KHI-TAI · BV-HET-TEST-MAT-GIO-THAT · BV-KET-TRANG · VS-TAI-LAI-QUAY-VONG
- Khoá lúc test: BV-BO-KHOA-CUA · BV-GOI-RA-NGOAI · BV-SUA-CAI-DAT · BV-BAO-KHACH · BV-GUI-THANG-MAY · VS-CAM-CA-TIN-THAT · BV-KHOI-PHUC-LUC-TEST · BV-TRANG-TEST-DONG-DON-APP · VS-CAM-CA-DON-THAT · BV-GO-HOA-LACH-KHOA · BV-QR-LOP-HAI
- Bật, tắt, khởi động lại: BV-AI-CUNG-BAT · BV-KHONG-PIN · BV-AI-CUNG-TAT · BV-KHONG-TU-TAT · BV-KHOI-DONG-QUEN-PHIEN · BV-KHOI-DONG-NEM-LOI · BV-DUNG-HONG-KET-MAI · BV-DUNG-HONG-SO-CON-MO · BV-TAT-BO-TRUOC-GHI-SAU · BV-SO-SOT-CHAN-BAT · BV-BAT-LUC-CHO-QR · VS-QR-HET-HAN-VAN-CHAN · BV-KHONG-BAO-QR · BV-HAI-LUOT-BAT · BV-TEP-AI-CUNG-DOC · BV-KHOA-NGUOI-TRE
- In, màn khách, bộ nhớ theo kho: BV-MAT-CHU-DON-THU · VS-LENH-THU-DI-TRUOC · BV-LENH-IN-LAN-KHO · BV-NHO-CHUNG · BV-GIO-THU-GIU-CHAN · BV-AO-NHO-CHUNG · BV-MAN-KHACH-MAT-NHAN · BV-MAN-KHACH-BO-DON-THAT · BV-KHOA-MAN-DOC-BAN-SAO

Đột biến 48/48 BẮT, đối chứng xanh.

## Soát độc lập (agent, soát mã + bảo mật)
- Lần 1: 1 nặng (trang test bấm xong đơn App thật), 5 vừa, 5 nhẹ. Lần 2: 1 vừa (khoá màn khách kiểm ở bản sao), 4 nhẹ. Lần 3: không còn lỗi, ĐẠT cả hai. Đã sửa hết, mỗi lỗi có ca thử + đột biến.
- Nhẹ để lại: cảnh báo Ahamove gần đây (`giaoHang.js` loiGanDay) dùng chung hai kho — chỉ là dòng cảnh báo, Ahamove khoá lúc test.

## Phát hiện (ngoài phiếu)
- Phần "Bán thật (xoá số liệu thử)" là BAN-THAT-2.

```
VIỆC:        BAN-THAT-1 — tạm dừng để test: quầy làm đủ chức năng trên bản sao, tắt là về như cũ
ĐÃ SỬA:      server/ban_that/** (mới), server/database.js, index.js, cửa in / màn khách / hộ / thông báo / nhật ký Cài đặt
             client: khoQuay.js, DaiTest.jsx, pages/BanThat/ (mới), api.js; dựng lại client/dist
BÀI THỬ:     thu_BANTHAT1.js trên code gốc → ĐỎ 9 ca (không có chế độ test, trang khai phiên cũ vẫn ghi đơn); sau vá → 107 XANH
ĐÃ RÀ K4:    mọi biến nhớ cấp tệp của server/ (ca L8 quét, phải xếp loại); mọi chỗ gọi mạng của quầy (2 chỗ); vùng KHÔNG đổi ghi ở Ảnh hưởng
CHƯA KIỂM:   thời gian chép kho thật từ Turso lên máy chủ Render; máy in thật; iPhone / iPad thật. Mất vài phút đầu khi máy chủ lên bản mới giữa lúc test: số thử bị dựng lại từ đầu (số thật không sao)
GIT:         541fabfac
BÀI HỌC:     KHOÁ 1 (ca L8) · NGUYÊN TẮC 3 (KHUON_LOI 30.12) · BỎ 0
```

Bộ kiểm đầy đủ trên 541fabfac: 294 PASS · 0 FAIL. Sau lần soát 3 chỉ dời dải test xuống dưới dải tên hộ, tách lời gọi ra banThatApi.js, sửa danh sách ở hai bài cũ (chat soát).

SOÁT LẦN CUỐI: ĐẠT

SOÁT BẢO MẬT: ĐẠT

HEAD ĐÃ KIỂM: 541fabfac
