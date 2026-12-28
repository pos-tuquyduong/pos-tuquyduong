# THU-NGAY-1 — trạng thái (chat POS bàn 54, 28.12.2026)

Ảnh hưởng: chỉ `cong_cu/thu_KHACHTQ1.js`. Mã quầy, dữ liệu, giao diện không đổi.
Cổng `cong-chay` chạy cả bản CŨ của bài trên code mới → chỉ xanh từ ngày 29.12.2026 trở đi; mở PR từ 29.12.

SOÁT LẦN CUỐI: chat soát thay

## Báo cáo
```
VIỆC:        THU-NGAY-1 — bài thử tab Khách không đỏ theo ngày
ĐÃ SỬA:      cong_cu/thu_KHACHTQ1.js — bỏ ngày sinh của khách ca trước trùng hôm nay (cả 29/02 mừng 28/02), dọn hai khách của ca N22b
BÀI THỬ:     bản cũ đỏ đúng 6 ngày trong năm; bản mới xanh ở 12 ngày thử, đủ 124 ca
ĐÃ RÀ K4:    mọi chỗ gieo `ngay_sinh` trong bài (dòng 170–211, 308–310, 442)
CHƯA KIỂM:   các bài khác có thể cũng đỏ theo ngày, chưa rà
GIT:         git log --oneline -3
BÀI HỌC:     KHOÁ 0 · NGUYÊN TẮC 1 · BỎ 0
```
## Bài học
- NGUYÊN TẮC: bài gieo dữ liệu theo ngày thật thì phải chạy thử ở đúng các ngày nó gieo cố định.

HEAD ĐÃ KIỂM: 3c8f4f50
