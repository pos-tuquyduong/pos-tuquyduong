# AO-MANKHACH-1 — trạng thái (chat POS bàn 54, 28.12.2026) — MÃ XONG, chưa mở PR

Gốc main `3fe99aea`. Không chung tệp mã với DONVI-1c, XOA-HOAN-1, THUE-MAU-1 (chỉ chung `kiem_tra_truoc_khi_giao.js` và `client/dist`).

## Cách làm
- `server/ao/aoApp.gen.js` (86 kB, sinh tự động): đóng CHÍNH hàm `dipHienTai` của App + phần mục áo (dip, splash, brand) trong kho nội dung của App (APP-KH main `2f3caef1`) bằng `cong_cu/chep_ao_app.js`; dòng đầu có mã băm. Nhờ vậy ngày, mẫu hình, công tắc, giá trị sai về mặc định đều giống App mà POS không viết lại luật nào.
- `server/ao/aoHomNay.js`: đọc bản nội dung App đang chạy (chỉ đọc lại khi số bản đổi) → gọi hàm đó → thêm hình riêng của màn khách, dòng nhỏ, địa chỉ ảnh đầy đủ.
- `/man-khach/noi-dung` thêm trường `ao` (null = không áo). Ảnh có sẵn tải thẳng từ tuquyduong.com, ảnh chủ quán tải lên lấy ở `/api/nd/anh/…`; địa chỉ lạ bị bỏ.
- `AoDip.jsx`, `aoDip.css`: trang chào + hình góc. Ảnh nào hỏng bỏ đúng ảnh đó; nền hỏng thì chữ đổi sang màu đọc được (đã chạy thật với mọi ảnh 404: còn tên quán + lời chúc trên nền kem).

## Ảnh hưởng
- ĐỔI: câu trả lời `/man-khach/noi-dung` thêm `ao`; vòng trang lúc rảnh thêm trang chào ở đầu KHI có áo; một dòng chữ ở Cài đặt › Màn khách.
- GIỮ NGUYÊN: `/trang-thai`, thu tiền, voucher, PIN, cảm ơn, mọi trang khi không có áo (D1, C5, C6); sáu bài màn khách cũ + NDAPI1 xanh, không sửa bài nào.
- Không thêm chỗ chọn áo, khoá Cài đặt, bảng hay cột.

## Đột biến (đối chứng xanh, 35/35 BẮT)
BV-CHEP-SUA-TAY BV-BAN-CHU-QUAN BV-GIO-POS BV-HINH-DOC BV-HINH-KHACH BV-HINH-NGANG BV-MAU-THEM BV-AO-TU-LAM BV-NHO-HO-GUOM BV-NHO-DO-SON BV-ANH-GOC-APP BV-TAT-MAN-MO BV-TAT-GOC BV-TAT-ROI BV-DO-SON-GIUA BV-NEN-TOI-SAI BV-NHO-MAI BV-DOC-LAI-MAI BV-LOI-THI-SAP BV-CUA-KHONG-GUI BV-DAU-VONG VS-KHONG-AO BV-TAT-VAN-CHAO BV-VE-CHAO BV-GOC-THUC-DON BV-MAU-TIEU-DE BV-NEN-TOI BV-CHU-GIUA BV-CHI-DOC BV-GOC BV-BANG-DAI BV-BANG-MAT-CHU BV-BAY-THIEU-HINH BV-ANH-HONG BV-QUEN-NAP-KIEU

## Phát hiện (không sửa ở đây)
1. App đổi luật áo hoặc bộ áo có sẵn (`src/dipLe.js`, `components/DipLe.jsx`, `noiDung/nd/`) → chạy lại `node cong_cu/chep_ao_app.js <kho APP-KH>`; quên thì hai nơi có thể lệch. Áo và chữ chủ quán sửa ở bảng Áo App KHÔNG dính việc này (là dữ liệu, tự theo). Đã ghi sổ điều phối.
2. `HOP_DONG_API_ND.md` còn câu "POS không hiểu nghĩa chữ": từ nay POS có đọc phần áo. Sửa câu đó ở việc sau của `/api/nd` (ngoài Phạm vi).
3. Mỗi lần thu tiền xong vòng trang chạy lại từ đầu → khách kế thấy trang chào 10 giây trước rồi mới tới Thực đơn. Đúng mẫu đã duyệt; chủ quán thấy lâu thì giảm `GIAY_CHAO`.

## Soát độc lập lần 1 (28.12, KHÔNG ĐẠT, 8 lỗi nhẹ) — đã sửa hết
1. Chữ trên băng rôn mất chữ đầu / cuối khi phông rộng → đo bề rộng bằng phông của máy rồi co (D5b; chụp lại bằng hai phông). 2. Màn dựng đứng: tuyết, khói sai cỡ → cỡ để ở biến riêng. 3, 4, 7, 8. Mẫu hình còn trống, công tắc áo Tết, giá trị sai, số sale: hai nơi lệch
   → bỏ cách chép năm tệp + bảng mặc định viết tay, dùng thẳng hàm App vẽ (B8–B11). 5. "Giảm chuyển động": hình đứng chết trên màn → ẩn. 6. Nền tối mà ảnh chưa về: chữ vàng trên nền kem → nền sẫm đứng sẵn. Ảnh hồ sơ đổi sang JPG (11 MB → 1,9 MB).
So lại với hàm App thật bằng bài của người soát: 14 bộ cài đặt × 1.100 ngày, không lệch.

SOÁT LẦN CUỐI: chat soát thay (vòng sửa chỉ gồm lỗi NHẸ, LUAT mục 6.5)

## Báo cáo
```
VIỆC:        AO-MANKHACH-1 — màn khách ở quầy tự mặc áo theo bảng "Áo App"
ĐÃ SỬA:      server/ao/ (mới) · server/utils/manKhach.js noiDung · ManKhach/chiaTrang.js, TrangRanh.jsx, AoDip.jsx, aoDip.css, index.jsx · CaiDat/ManKhach.jsx một dòng
BÀI THỬ:     thu_AOMANKHACH1 trên gốc 2 đạt · 7 hỏng → sau vá 30 · 0
ĐÃ RÀ K4:    một chỗ gửi nội dung màn khách, một chỗ chia trang; hai chỗ vẽ ảnh nền / góc cùng dùng một hàm bỏ ảnh hỏng
CHƯA KIỂM:   máy tính bảng thật ở quầy (độ mượt hình bay chạy cả ngày); mạng quầy tới tuquyduong.com; ảnh chụp ngang + dọc ở anh/ là từ trình duyệt máy chat
GIT:         git log --oneline -3
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 0 · BỎ 0
```
## Bài học
- KHOÁ: "giống kho kia" thì chạy chính mã kho kia (đóng thành tệp sinh tự động, có mã băm — A1), không chép từng mảnh rồi viết nốt phần còn lại.

Bộ kiểm `--day-du` 29.12 00:43: PASS 283 · FAIL 0.

HEAD ĐÃ KIỂM: c1757700
