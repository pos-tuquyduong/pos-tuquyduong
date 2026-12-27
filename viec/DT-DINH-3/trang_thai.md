# DT-DINH-3 — trạng thái

```
VIỆC:        DT-DINH-3 — iPhone: dải tên hộ ở đầu màn vẫn mờ
ĐÃ SỬA:      client/index.html — <div id="dinh-trang"> đầu body; client/src/index.css — luật dải + khu dải lùi (chỉ standalone + iOS); dựng lại client/dist
BÀI THỬ:     thu_DTDINH1 +7 ca D, +4 ca C: trên gốc ĐỎ (25 · 7), sau sửa XANH (32 · 0)
ĐÃ RÀ K4:    grep safe-area-inset-top client/src → 16 dòng ở index.css + banHang.css, KHÔNG đổi dòng nào. --cao-dai tự đo theo khu dải nên thẻ góc, chuông theo sau. KHÔNG đổi: Safari thường, Android,
             máy tính, màn khách, luật DT-DINH-1/2. Chạy lại: GIAODIEN4b, GIAODIEN5, HIENTHI1, CHUONGKEO1, DONVI1bUI, DONHOP1 xanh
CHƯA KIỂM:   iPhone thật (máy mây không có hiệu ứng này của iOS) — chủ quán mở lại xem. --day-du: để cổng cong-chay của PR chạy
GIT:         ae71d10b
             Đột biến 11/11 BẮT, đối chứng xanh; DT-DINH-1 72/72, DT-DINH-2 3/3 vẫn đúng
BÀI HỌC:     KHOÁ 7 (D1–D7) · NGUYÊN TẮC 1 (lỗi chỉ thấy trên máy thật thì tìm luật gốc của trình duyệt trước, đừng bắt chủ quán gỡ biểu tượng để thử) · BỎ 0
```
Đột biến: BV-BO-DAI · VS-QUEN-BUILD · VS-DAI-KHONG-DUNG-DAU (D1) · VS-CAO-10 · VS-KHONG-NEN · VS-KHONG-FIXED (D2) · VS-HIEN-MOI-MAY (D3) · VS-CA-SAFARI (D4) · BV-KIEU-CU-KHONG-LUI · VS-DAI-CHE-TEN-HO (D5) ·
VS-DE-MAN-KHACH (D6).

SOÁT LẦN CUỐI: chat soát thay

HEAD ĐÃ KIỂM: ae71d10b
