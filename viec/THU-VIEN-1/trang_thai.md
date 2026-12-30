# THU-VIEN-1 — trạng thái

## Nguyên nhân
`proxy-addr` 2.0.7 đi kèm Express, có lỗ hổng nghiêm trọng CVE-2026-90711, bản vá 2.0.8 ra 15.09.2026. `package-lock.json` giữ đúng bản cũ, không phép kiểm nào hỏi npm nên không ai biết tới khi Replit chặn tải 30.12.
Quầy không dính đúng cách khai thác: `trust proxy = 1` là đếm một tầng, không khai dải mạng (`server/index.js`), IP khách lấy từ Cloudflare (`server/utils/ipKhach.js`).

## Ảnh hưởng (rà trước khi viết)
- ĐỔI: bản thư viện (chỉ bản vá / bản nhỏ), `client/dist`; `/backup/restore` và `/preview-restore` từ chối người không phải chủ quán trước khi nhận tệp, tệp trên 100 MB → 413 `TEP_QUA_LON`.
- GIỮ NGUYÊN: `package.json`; nguồn và băm của `xlsx`; câu 403, mọi bước sau của khôi phục; ảnh nội dung App vẫn ≤ 512.000 byte; `/api/kh`, `/api/nd`, `/api/chimai`; đăng nhập, webhook, thẻ Ví; không bước nâng cấp.
- Chỗ dùng `multer`: `server/nd/duong.js` (sửa), `server/routes/backup.js` (sửa), `server/routes/settings.js` (trần 500 KB rồi chặn tiếp ở 60 KB, không đổi kết quả).
- Song song: CONG-IN-LOI-1 (PR #302) chung `kiem_tra_truoc_khi_giao.js`, khác chỗ → gộp sau, ghép main.

## Chỗ vá → đột biến
- Tệp khôi phục: BV-NHAN-TRUOC-KIEM-SAU · VS-QUEN-KIEM-CHU · BV-KHONG-TRAN · VS-TRAN-DU-MOT · VS-QUA-CO-THANH-500 · VS-CHAN-CA-CHU-QUAN
- Danh sách cửa mở: VS-CUA-MOI-QUEN-KHOA · VS-GO-KHOA-CUA-CU
- Trần ảnh nội dung App: BV-ANH-DU-MOT · VS-ANH-THIEU-MOT
- Khoá thư viện: BV-KHOA-CU · VS-XLSX-MAT-BAM

Đột biến 12/12 BẮT, đối chứng xanh.

## Rà lỗ hổng tương tự (30.12)
- 565 cửa của máy chủ, gõ không vé: chỉ các cửa cố ý công khai mở (đăng nhập, ảnh, menu cho App, webhook có chữ ký). Vé của App khách, vé không chữ ký: không vào được cửa quầy.
- Lịch sử kho (mọi nhánh): không thấy khoá thật; `JWT_SECRET` trong `.replit` là khoá thử, đã đối chiếu khác Render 24.08.2026 (CHECKLIST P7).
- Tìm thấy và đã vá: nhân viên nào cũng gửi được tệp khổng lồ vào cửa khôi phục, làm đầy bộ nhớ máy chủ.

## Soát độc lập: ĐẠT (1 nặng đã sửa · 0 vừa · 6 nhẹ)
- N1 multer 2.5 làm lọt ảnh dư 1 byte → đã sửa. Nhẹ đã sửa: ba mức bản thấp nhất ghi cho đúng, thêm axios và react-router, bánh cóc cửa 565, gắn bằng mảng đường.
- Nhẹ để lại: cổng chỉ hỏi thư viện chạy thật, không hỏi thư viện chỉ dùng lúc dựng; tệp 100 MB của chính chủ quán vẫn tốn ~200 MB bộ nhớ.
- 92 gói đổi bản: băm và chữ ký npm đúng, không có lệnh chạy lúc cài.

## Phát hiện (ngoài phiếu, chưa làm)
- `.replit` dùng Node 20 (hết hạn hỗ trợ 04.2026), chỉ là máy thử. Bản Node trên Render: chưa kiểm.


```
VIỆC:        THU-VIEN-1 — nâng thư viện có lỗ hổng, rà lỗ hổng tương tự, thêm máy canh
ĐÃ SỬA:      package-lock.json, client/package-lock.json — bản vá; dựng lại client/dist
             server/nd/duong.js — trần cỡ ảnh theo cách hiểu của multer mới
             server/routes/backup.js — kiểm chủ quán trước khi nhận tệp khôi phục, trần 100 MB
             cong_cu/thu_THUVIEN1.js, thu_CUAMO1.js (mới); KHUON_LOI.md, CHECKLIST_CODE.md B8, B9, G
BÀI THỬ:     trên code gốc ĐỎ 13 ca khoá bản + 4 ca tệp khôi phục (bang_chung_do.txt); sau sửa XANH
ĐÃ RÀ K4:    grep "multer(" → 3 chỗ, đã xét hết; gõ 565 cửa không vé; vùng KHÔNG đổi ghi ở Ảnh hưởng
CHƯA KIỂM:   máy chủ thật sau khi lên bản; bản Node trên Render; kho Chi Mai, App iPhone, Android (đã gửi thư)
GIT:         9f209bac
BÀI HỌC:     KHOÁ 2 (tự hỏi lỗ hổng mới · danh sách cửa mở) · NGUYÊN TẮC 2 (B8, B9) · BỎ 0
```

SOÁT LẦN CUỐI: ĐẠT

SOÁT BẢO MẬT: ĐẠT

HEAD ĐÃ KIỂM: 9f209bac8
