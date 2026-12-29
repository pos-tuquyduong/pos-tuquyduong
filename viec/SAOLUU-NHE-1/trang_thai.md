# SAOLUU-NHE-1 — trạng thái

## Ảnh hưởng (rà trước khi viết)
- ĐỔI: cách đọc bảng để sao lưu (theo mốc rowid, không OFFSET); "Tải tất cả" đưa tệp nén khi kho quá 20.000 dòng; khôi phục nhận thêm hai loại tệp nén; tin "Sao lưu" về máy chủ quán khi trễ 36 giờ; vài câu ở màn Sao lưu.
- GIỮ NGUYÊN: `GET /backup/tu-dong` không tham số (script Drive đang chạy) vẫn Excel cùng tên, cùng trang; mọi cổng khôi phục (máy trống, PIN, tệp thiếu trang, khách đã xoá); trần 6 lượt / giờ / IP; `/api/kh`, `/api/nd`, `/api/chimai`; sổ thuế `/thue/tu-dong`; không bước nâng cấp.
- Song song: nhánh mở ở kho POS lúc 18:55 không có nhánh nào đụng các tệp này (CONG-IN-LOI-1 chỉ đụng tu_chay/).

## Chỗ vá → đột biến
- Đọc theo mốc: BV-MOC-CUOI · VS-CHAN-KHOA-CHU · VS-QUEN-BO-COT · VS-KHONG-DOC-IT-LAI · VS-KHONG-DOC-DAY-LEN
- Ghi / đọc tệp nén: VS-SOT-TEP-HONG · VS-NHI-PHAN-IM-LANG · BV-DONG-CUOI · VS-KHONG-DEM-DONG · VS-LECH-COT · VS-DONG-SAU-CUOI · VS-TRUNG-TRANG · VS-BAN-MOI-HON · VS-SO-DONG
- Ảnh gửi dần, chép lại: VS-CUNG-GIAY-LO · VS-TAM-LON-KET · VS-VUA-GHI-DA-GUI · VS-DEM-CHUNG · VS-MOC-SAI-QUA · VS-GHI-DE-ANH · VS-ANH-BANG-LA · VS-ANH-DI-DUONG-BANG
- Cửa tự động: VS-KHOA-NAO-CUNG-QUA · VS-KHOA-VAO-TEP · VS-EXCEL-CU-MAT · VS-DANG-LA · VS-QUEN-LAN-LAY · VS-SOT-TEP-GUI · BV-NHAT-KY-CAI-DAT
- Khôi phục, tải tay: BV-DOC-TEP-NEN · VS-NGUONG-QUA-CAO · VS-LUON-NEN · VS-DUOI-SAI
- Báo trễ: VS-TRE-35 · VS-TRE-37 · VS-QUEN-LUC-TAO · VS-BAO-DEM · VS-QUAN-LY-NHAN · VS-MAY-DA-TAT
