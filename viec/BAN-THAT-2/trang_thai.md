# BAN-THAT-2 — trạng thái

## Ảnh hưởng
- ĐỔI: trang Cài đặt › Trạng thái quán có thêm phần "Bán thật (xoá số liệu thử)"; hai cửa mới GET, POST `/api/pos/ban-that/xoa-thu` (chỉ chủ quán, ghi thì hỏi PIN); bước nâng cấp 138 (bảng `pos_ban_that`, chỉ thêm); `beginTransaction()` có thêm hàm `nhieu` (gửi nhiều câu cùng lúc, chung một vòng mạng; hàm cũ giữ nguyên); số hoá đơn in kế tiếp lấy số lớn hơn giữa "đã in mấy tờ" và "số lớn nhất đã in"; menu bỏ mục "Dọn dữ liệu thử", cửa `/don-thu` cũ đóng sau khi đã bán thật.
- GIỮ NGUYÊN: mọi công thức tiền, ví, điểm, gói, thẻ, kho, thuế, két; chế độ test; `/api/kh`, `/api/chimai`; sao lưu và khôi phục. Chưa bấm nút thì quầy chạy y như trước.
- Việc mở song song: nhánh `viec/HT-*` của chat Hạ tầng (bước 140), không đụng tệp nào ở đây.

## Chỗ vá → đột biến
- BV-QUEN-KE-BANG · BV-GIU-BANG-THEO-DON · BV-XOA-KHOA-CHONG-TRUNG · BV-XOA-DA-MOI-DANH-GIA · BV-AI-CUNG-BAM · BV-AI-CUNG-XEM · BV-KHONG-PIN · BV-KHONG-CHU · VS-CHU-CHINH-XAC · BV-CHUA-CHON-VAN-XOA · BV-NHAN-DONG-LA · BV-CHON-LECH · BV-KHONG-SO-MA · BV-BANG-LA-VAN-CHAY · BV-DANG-TEST-VAN-XOA · BV-DANG-DO-VAN-XOA · BV-BO-QUA-QR-CHO · BV-BO-QUA-GIAO · BV-MAT-CHOT · BV-TUNG-CAU-MOT · BV-NUOT-LOI-GIUA-LOAT · BV-MO-NHIEU-GIAO-DICH · BV-SAN-DA-CHUYEN-MAT · BV-SAN-GIU-CA-TUAN-KHAC · BV-MA-AHAMOVE-SONG-LAI · BV-VAO-VI-MAT · BV-MAN-KHACH-NHO-CU · BV-DON-CU-CON-SONG · BV-KHONG-BAO-HET-HANG · BV-MAN-LAT-KHONG-HOI · BV-MAN-QUEN-LUA-CHON · BV-MAN-GIU-LUA-CHON-CU · VS-DANG-DO-MAI · BV-KHONG-DAU-DA-BAM · BV-DAY-VI-LONG · BV-DAY-MUA-GOI-MAT · BV-DAY-GOI-MAT · BV-DAY-THE-MAT · BV-DAY-VOUCHER-MAT · BV-DAY-GIFT-MAT · BV-DAY-DIEM-MAT · BV-DAY-VI-ME-MAT · BV-DAY-MA-BILL-MAT · BV-TIEN-VE-QUEN · BV-TIEN-VE-DA-XU-LY · BV-TIEN-VE-DON-HUY-MAT · BV-MAN-KEO-IM-LANG · BV-HOI-DON-HUY · BV-APP-VAO-TIEN-MAT · BV-KEO-MOT-BAC · BV-SOT-MON · BV-XOA-CA-KHACH-GIU · BV-KHACH-VE-0-CON-VI · BV-DON-KHONG-XOA · BV-VIEC-HOM-NAY-MAT · BV-SO-HD-CAP-LAI · BV-LUOT-MA-GIU-NGUYEN · BV-VOUCHER-SONG-SOT · BV-QUA-KHONG-TRA · BV-LOI-MOI-MAT · BV-TIEN-VE-GIU-MAT · BV-MAT-BAO-TIEN-VE · BV-KET-HAI-HO · VS-KET-MO-THUA · BV-KHONG-GIAO-DICH · BV-TOM-TAT-LO-SDT · BV-SO-HOA-DON-LAP · VS-SO-HOA-DON-CHI-LON · BV-SAO-LUU-GO-DAU · BV-MAN-KHONG-KEO · BV-MAN-KEO-NGUOC · BV-MAN-QUEN-TAI · BV-MAN-BO-QUA-THIEU · BV-HIEN-LUC-TEST

Đột biến 74/74 BẮT, đối chứng xanh.

## Soát độc lập
Lần 1: 2 nặng (giao dịch 78 lượt gửi, quá dài cho kho ở xa; đơn đang Giữ bị lật sang Xoá không hỏi), 5 vừa, 5 nhẹ, 12 đột biến sống. Đã sửa hết.
Lần 2: 1 vừa (tiền về dính đơn đã huỷ bị xoá im lặng), 3 nhẹ. Đã sửa. Người soát thử thêm trên máy chủ kho giả qua HTTP: đứt mạng, kho bận, treo đều không xoá dở dang.
Lần 3: ĐẠT, không còn nặng / vừa. Sau đó bộ kiểm HAN-CHO-1 không nhận lệnh gửi gộp của thư viện → đổi sang gửi cùng lúc qua đúng lối có hạn sẵn có (không sửa bộ kiểm), soát lần 4 cho riêng chỗ này: 1 nặng (kho tự huỷ giao dịch giữa loạt thì các câu sau chạy ngoài giao dịch) → mọi câu ghi của loạt mang chốt "còn dấu của giao dịch này"; người soát đã thử cách sửa này trên máy chủ kho giả: kho y nguyên. Lần 5: kho giả tự huỷ ở 10 vị trí, 19 lượt, lượt nào cũng y nguyên; ĐẠT. Bảo mật ĐẠT mọi lần.

## Phát hiện (chưa làm)
- 1. Công cụ dọn cũ (`server/utils/donThu.js`, màn `DonThu.jsx`, `thu_KHSDT1.js`) nay là mã thừa: gỡ ở việc dọn riêng.
- 2. Phiên được giữ từng xác nhận tay mà đơn đã xoá: Đối soát ghi "đơn null" — nên đổi chữ thành "đơn đã xoá".
- 3. Sau khi chủ quán bấm: app Linh Mai phải kéo lại số từ ngày đầu (thư gửi chat Linh Mai).

```
VIỆC:        BAN-THAT-2 — nút "Bán thật (xoá số liệu thử)"
ĐÃ SỬA:      server/ban_that/bang.js, donVi.js, xoaThu.js (mới), duong.js; server/database.js (nhieu); server/nang_cap/138_ban_that.js; utils/soHoaDonIn.js; routes/backup.js, don-thu.js; client pages/BanThat/XoaThu.jsx, chonGiu.js (mới), BanThat.jsx; menu.js; dựng lại client/dist
BÀI THỬ:     thu_BANTHAT2 (125) + 6 bài cũ sửa: trên code gốc → ĐỎ; sau sửa → XANH (bang_chung_do.txt)
ĐÃ RÀ K4:    PRAGMA mọi bảng có cột mã đơn / SĐT (ca A3, A4 canh); mọi dây đơn ↔ khách (ca C2); mọi chỗ nhớ theoKho; khẳng định không đổi: xem mục Ảnh hưởng
CHƯA KIỂM:   Turso thật, iPhone thật, app Linh Mai và App khách thật sau khi bấm. Chưa bấm và không được bấm trên quầy thật: chỉ chủ quán
GIT:         xem HEAD ĐÃ KIỂM
BÀI HỌC:     KHOÁ 1 (ca A4: bảng mới chưa xếp loại giữ / xoá → đỏ, nút từ chối chạy) · NGUYÊN TẮC 2 (giao dịch nhiều câu thì gom lượt gửi; lựa chọn kéo theo về phía XOÁ luôn phải hỏi) · BỎ 0
```

SOÁT LẦN CUỐI: ĐẠT
SOÁT BẢO MẬT: ĐẠT

Bộ kiểm đầy đủ: 298 PASS · 0 FAIL ở `4c34463f4`; sau đó chỉ thêm chốt của câu xoá (`xoaThu.js`) và hai ca thử, bài thu_BANTHAT2 chạy lại xanh 125/125, bộ kiểm đầy đủ trên HEAD do cổng PR chạy.

HEAD ĐÃ KIỂM: 2b6168eee
