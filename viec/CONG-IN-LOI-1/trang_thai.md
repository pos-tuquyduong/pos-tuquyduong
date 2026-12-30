# CONG-IN-LOI-1 — trạng thái

```
VIỆC:        CONG-IN-LOI-1 — cổng đỏ thì nói đỏ ở phép nào
ĐÃ SỬA:      tu_chay/cong.js — duoiKemDo (chỉ chữ in của A13); tu_chay/thu_cong.js +1 ca; kiem_tra_truoc_khi_giao.js nâng ngưỡng đơn vị 148 → 149
BÀI THỬ:     thu_cong.js: cong.js gốc → ĐỎ đúng ca mới (426 · 1), sau vá → XANH (426 · 0)
ĐÃ RÀ K4:    grep "duoi(" tu_chay/cong.js → 5 chỗ; 4 chỗ kia in lỗi của MỘT bài / một lệnh cài (phần đuôi là đủ), giữ nguyên. KHÔNG đổi: luật chấm, trần, mã thoát
CHƯA KIỂM:   nhật ký thật trên GitHub — chỉ thấy ở PR đỏ đầu tiên sau khi gộp (cổng chạy bản của main)
GIT:         fabfa7b6
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 0 · BỎ 0
```
SOÁT LẦN CUỐI: chat soát thay

HEAD ĐÃ KIỂM: fabfa7b6

Chủ quán ĐỒNG Ý 29.12.2026 20:05 (câu C7, trang bấm thử 2). Ghép main có CHIMAI-4, SAOLUU-NHE-1; phần sửa không đổi dòng nào.

Ghép main có THU-VIEN-1 (30.12), không xung đột, phần sửa không đổi dòng nào; thu_cong.js chạy lại xanh.

HEAD ĐÃ KIỂM: a111c1a84

Chủ quán ĐỒNG Ý 30.12.2026 13:34 cho chat POS cài thay (sổ quyết định). Đã chép hai tệp cong.js, thu_cong.js, so khớp từng byte với tu_chay/; settings.json, người gác không đổi.
Vì sao Replit đỏ: dựng lại bằng Node 20.20.2 ra ba bài đỏ (KHOCHAM1, thu_cong, CT1b — Node 20 không có node:sqlite); Node 22 (cổng GitHub) xanh.

HEAD ĐÃ KIỂM: ff529dd72
