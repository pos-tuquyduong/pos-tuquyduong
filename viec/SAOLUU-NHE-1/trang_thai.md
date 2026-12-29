# SAOLUU-NHE-1 — trạng thái

## Ảnh hưởng (rà trước khi viết)
- ĐỔI: cách đọc bảng để sao lưu (theo mốc rowid, không OFFSET); "Tải tất cả" đưa tệp nén khi kho quá 20.000 dòng; khôi phục nhận thêm hai loại tệp nén; tin "Sao lưu" về máy chủ quán khi trễ 36 giờ; vài câu ở màn Sao lưu.
- GIỮ NGUYÊN: `GET /backup/tu-dong` không tham số (script Drive đang chạy) vẫn Excel cùng tên, cùng trang; mọi cổng khôi phục (máy trống, PIN, tệp thiếu trang, khách đã xoá); trần 6 lượt / giờ / IP; `/api/kh`, `/api/nd`, `/api/chimai`; sổ thuế `/thue/tu-dong`; không bước nâng cấp.
- Song song: nhánh mở ở kho POS lúc 18:55 không có nhánh nào đụng các tệp này (CONG-IN-LOI-1 chỉ đụng tu_chay/).

## Chỗ vá → đột biến
- Đọc theo mốc: BV-MOC-CUOI · VS-CHAN-KHOA-CHU · VS-QUEN-BO-COT · VS-KHONG-DOC-IT-LAI · VS-KHONG-DOC-DAY-LEN · BV-KEO-CA-COT-BO · BV-DUNG-LAI · VS-SO-PHU-CUNG-KE · VS-DANG-DOI-VAN-TINH
- Ghi / đọc tệp nén: VS-SOT-TEP-HONG · VS-NHI-PHAN-IM-LANG · BV-DONG-CUOI · VS-KHONG-DEM-DONG · VS-LECH-COT · VS-DONG-SAU-CUOI · VS-TRUNG-TRANG · VS-BAN-MOI-HON · VS-LOAI-LA · BV-DON-TEP-TAM · VS-DON-TEP-DANG-GUI · VS-SO-DONG
- Ảnh gửi dần, chép lại: VS-CUNG-GIAY-LO · VS-TAM-LON-KET · VS-VUA-GHI-DA-GUI · VS-DEM-CHUNG · VS-MOC-SAI-QUA · VS-GHI-DE-ANH · VS-ANH-BANG-LA · VS-ANH-DI-DUONG-BANG · BV-ANH-CU-THANG · VS-THIEU-COT · BV-ANH-PHIEU-SUA · VS-ANH-KHONG-GHI-LAY · BV-NHAN-DANG · VS-NHAN-DANG-BO-TAM · VS-CON-ANH-DA-BAO-DU
- Cửa tự động: VS-KHOA-NAO-CUNG-QUA · VS-KHOA-VAO-TEP · VS-EXCEL-CU-MAT · VS-DANG-LA · VS-QUEN-LAN-LAY · BV-GHI-TRUOC-KHI-GUI · VS-SOT-TEP-GUI · BV-NHAT-KY-CAI-DAT
- Khôi phục, tải tay: BV-DOC-TEP-NEN · VS-NGUONG-QUA-CAO · VS-LUON-NEN · VS-DUOI-SAI
- Báo trễ: VS-TRE-35 · VS-TRE-37 · VS-QUEN-LUC-TAO · VS-BAO-DEM · VS-QUAN-LY-NHAN · VS-MAY-DA-TAT · VS-ANH-TRE-MU · VS-ANH-CHUA-LAY-DA-KEU

## Soát lần 1 (agent độc lập, HEAD e4c7ba91): KHÔNG ĐẠT 2 nặng · 7 vừa → đã sửa hết
- N1 bộ kiểm sập vì dòng gọi bài đứng trước chỗ khai MT_SACH → dời xuống. N2 ba bài cũ (SAOLUU2 B11, GIAODIEN5 E2c, HUONGDANPHA1 A4e) đổi theo hành vi mới.
- V1 ghi "lần lấy" sau khi gửi HẾT ở cả Excel. V2 không kéo cột bỏ. V3 sổ tiền đổi giữa lúc đọc → dựng lại, tối đa 3 lần. V4 tấm mới hơn thắng. V5 ảnh phiếu sửa mang giờ chép. V6 thẻ Sao lưu nói ảnh đã cất tới lúc nào, báo trễ cả ảnh. V7 ghi từng tấm, không giữ khoá ghi.
- Nhẹ đã sửa: đếm dòng thật thay số id lớn nhất; chữ ở Tiếng của quán; loại tệp lạ, tệp ảnh thiếu cột báo rõ; dọn tệp tạm quá một giờ lúc khởi động; hạ trần giải nén 300 MB; ca C3 so cả trang Cài đặt.

## Soát lần 2 (HEAD a02584b3): KHÔNG ĐẠT 1 nặng · 3 vừa → đã sửa hết
- N3 bài thử không gán biến kết nối kho, thay module kết nối trong bộ nhớ. V8 chỉ sổ dính số dư mới làm dựng lại; hết lượt mà còn đổi thì gửi kèm X-TQD-Dang-Doi, KHÔNG tính là đã có bản sao. V9 dọn tệp tạm hỏng không chặn quầy mở. V10 ảnh hoá đơn, tiếng báo trùng số id thì so nội dung, cấp id mới, không đè.
- Nhẹ đã sửa: chụp mốc lần hai hỏng vẫn xoá tệp tạm; dọn tệp theo tiến trình đã chết; đọc tên cột bằng câu SELECT để rớt mạng được đọc lại; "đã cất tới" chỉ ghi khi hết ảnh; bên nhận bỏ thì thôi dựng.
- Nhẹ để lại: chép ảnh hỏng giữa chừng chưa có dòng nhật ký (chép lại là đủ); tệp ảnh sửa tay có ô lạ ra 500.

## Phát hiện (ngoài phiếu, chưa làm)
- Ảnh biên lai hoàn tiền (`pos_hoan_tien.anh`) chưa có trong bản sao nào (từ HOAN-TIEN-2).
- `multer` ở hai cửa khôi phục nhận tệp vào bộ nhớ trước khi kiểm chủ quán, không trần cỡ (có từ trước).
- `/export/:table` tải một bảng lớn vẫn dựng Excel trong bộ nhớ.

## Soát lần 3 (HEAD f344e7a5): ĐẠT, 0 nặng · 0 vừa
Sửa thêm 1 lỗi nhẹ (sổ khách tự xoá tài khoản). Nhẹ để lại, bản đêm sau tự đúng: huỷ đơn 0đ dùng voucher / lấy từ gói / đơn sàn đúng lúc đang dựng; tiếng báo cấp số mới thì chọn lại tiếng trong Cài đặt.

Đột biến 56/56 BẮT, đối chứng xanh.

```
VIỆC:        SAOLUU-NHE-1 — sao lưu đêm gọn, có cả ảnh
ĐÃ SỬA:      server/utils/saoLuuNen.js (mới) — đọc theo mốc, ghi dần tệp nén, ảnh gửi dần, chép ảnh
             server/routes/backup.js — ?dang=nen, /tu-dong/anh, dựng lại khi sổ tiền đổi, khôi phục hai dạng tệp, tải tay theo cỡ kho
             server/utils/khoiPhuc.js, khoaSaoLuuPos.js; server/thong_bao_nv/ — báo trễ 36 giờ; server/kho/anhPhieu.js — ảnh phiếu sửa mang giờ chép
             client: Settings.jsx, KhoaSaoLuuPos.jsx, AmThanh.jsx, api.js; dựng lại client/dist
BÀI THỬ:     8 bài trên gốc ĐỎ (bang_chung_do.txt), sau sửa XANH; diễn tập 10 máy trống khớp từng ô
ĐÃ RÀ K4:    grep "OFFSET", "docTrang", "\.xlsx", "export-all" → mọi đường xuất dùng chung một cách đọc; vùng KHÔNG đổi ghi ở Ảnh hưởng
CHƯA KIỂM:   Turso, Render, Google Drive thật; script Drive bản mới do chat App KH viết; iPhone thật chọn tệp .gz
GIT:         8e33b00f
BÀI HỌC:     KHOÁ 3 (tệp bằng Excel từng ô · bỏ giữa chừng không tính đã lấy · sổ tiền đổi thì dựng lại) · NGUYÊN TẮC 0 · BỎ 0
```

SOÁT LẦN CUỐI: ĐẠT

SOÁT BẢO MẬT: ĐẠT

HEAD ĐÃ KIỂM: 8e33b00f1
