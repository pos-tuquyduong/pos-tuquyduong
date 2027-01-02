# BAOCAO-MON-1 — trạng thái

## Ảnh hưởng
- ĐỔI: Báo cáo có thêm tab "Món & người bán" (`/reports?tab=mon`); cửa mới `GET /reports/mon`; `GET /reports/staff` nay chỉ chủ quán (403 `CHI_CHU_QUAN`), chưa màn nào gọi cửa này; README bỏ dòng mật khẩu ban đầu.
- GIỮ NGUYÊN: số của `/reports/daily`, `/sales`, `/products`, `/discounts`, `/staff` (chủ quán); cửa Linh Mai (chỉ xuất thêm hằng `KENH`); `/api/kh`; công thức doanh thu, hoàn, hộ. Không ghi gì vào kho, không bước nâng cấp.
- Việc mở song song: nhánh `viec/HT-*` của chat Hạ tầng, không đụng tệp nào ở đây.

## Chỗ vá → đột biến
- BV-GOI-LA-LY · BV-TOPPING-LA-LY · BV-TEN-CU · VS-KHUNG-DEN-GOM · BV-KHUNG-TU-BO · BV-NGOAI-GIO-MAT · BV-NGOAI-GIO-MON-MAT · BV-APP-LA-SAN · BV-LY-GOI · BV-CHUA-BAN-TOPPING · BV-CHUA-BAN-NGUNG · BV-XEP-NGUOC · VS-KY-TRUOC-LECH · BV-TRON-THANG · BV-THANG-DO-DANG · BV-NUA-NGAY · VS-NGAY-CU-CAT-GIO · BV-CAU-DOC-KHONG-CAT-GIO · BV-TIEN-CHUA-TRU-HOAN · BV-NGUOI-CHUA-TRU-HOAN · BV-NGUOI-DON-HUY · BV-LO-NGUOI-BAN · BV-LO-STAFF · BV-KHONG-QUYEN · BV-NGAY-SAI · BV-LAN-HO · BV-GOI-Y-SOM · BV-GOI-Y-MON-PHA-TAI-CHO · BV-CHUAN-BI-MOT-TUAN · BV-CHUAN-BI-IT · BV-KEM-IT-DON · BV-KEM-TI-LE · BV-KEM-TINH-CO · BV-VANG-KHONG-THEO-GIO · BV-VANG-CHUA-MO · BV-VANG-KHONG-CHENH · BV-VANG-DA-CO · BV-VANG-QUA-DEM · BV-CHIA-0 · BV-NGUOC-NGAY · BV-VE-MAT-NGUOI · BV-VE-MAT-NGOAI · BV-HO-GOI-Y · BV-HO-NGUOI · BV-HO-TIEN · BV-HO-TOPPING · BV-HO-KY-TRUOC · BV-HO-STAFF · BV-HO-KEM-CAP · BV-HO-KEM-MON · BV-SOM-BO-NGOAI-KHUNG · BV-NHAC-HO-THUA · BV-KEM-COMBO · BV-KEM-GOI · BV-KEM-NGUNG · BV-CHUAN-BI-NGUNG · BV-NGAY-BAN-DEM-DONG · BV-KHONG-DOC-GIO-VANG · BV-TRUOC-GIO-SAI · BV-CHAY-NGOAI-KHUNG · BV-VANG-GAN-NHU-DONG-CUA · BV-DEN-NGAY-MAI · BV-THU-SAI · BV-VE-MAT-GOI-Y · BV-VE-RONG

Đột biến 65/65 BẮT, đối chứng xanh.

## Soát độc lập
Lần 1: KHÔNG ĐẠT, 3 vừa (gợi ý món đã ngừng bán; câu "trước 14 giờ" sai khi sáng đã bán; bài thử chưa khoá lọc hai hộ từng câu đọc), 4 nhẹ. Số và quyền đúng: 14.100 phép so độc lập khớp. Đã sửa hết trừ N4.
Lần 2: ĐẠT, không lỗi nặng / vừa; 3 nhẹ (hai câu đọc bán kèm chưa khoá lọc hộ, thiếu một ca giờ sớm, một dòng chữ thừa) đã sửa. Câu đếm TỔNG đơn của bán kèm đổi sang cả quán vẫn sống: chỉ làm phép "hơn mức tình cờ" nới ra, chưa có ca.

## Phát hiện (chưa làm)
- 1. Gợi ý tính lại mỗi lần đổi ngày (khoảng 7 câu đọc), đo 1,2 giây với 365 ngày × 120 đơn và trễ giả 200 ms. Chưa cần tách.
- 2. Hai hộ dùng chung bếp: gợi ý chuẩn bị chỉ tính hộ đang bán, màn có ghi rõ. Muốn cộng hai hộ thì hỏi chủ quán.
- 3. Cửa cũ `/reports/daily` (một ngày) và `GET /orders` vẫn kèm tên người bán của TỪNG đơn như trước; quản lý tự cộng tay được. Màn Đơn đang cần tên đó.
- 4. `CHECKLIST_CODE.md` còn nhắc mật khẩu ban đầu → DON-KY-THUAT.

```
VIỆC:        BAOCAO-MON-1 — Báo cáo › Món & người bán
ĐÃ SỬA:      server/bao_cao/tinh.js, duLieu.js (mới); routes/reports.js (/mon, /staff); utils/doanhThuNgay.js (doanhThuNguoi), doiSoat.js, chimai/duLieu.js (xuất hàm có sẵn); client pages/BaoCao/ (mới), Reports.jsx, utils/api.js, index.css; README.md
BÀI THỬ:     thu_BAOCAOMON1 (56): trên code gốc → ĐỎ; sau sửa → XANH (bang_chung_do.txt)
ĐÃ RÀ K4:    mọi câu đọc đơn trong bao_cao/ qua `doc` (lọc hộ), đột biến từng câu (trừ câu đếm tổng đơn); ai gọi /reports/staff: không màn nào. Khẳng định không đổi: xem mục Ảnh hưởng
CHƯA KIỂM:   Turso thật, iPhone thật; đổi ngày nhanh và đổi hộ khi đang mở màn chỉ thử bằng Chromium / đọc mã, chưa có ca tự động
GIT:         xem HEAD ĐÃ KIỂM
BÀI HỌC:     KHOÁ 1 (ca D7: thêm số hộ kia rồi so CẢ câu trả lời) · NGUYÊN TẮC 1 · BỎ 0
```

## Bài học
- Lọc theo hộ: kiểm một con số là chưa đủ. Gieo số của hộ kia ở MỌI bảng rồi so cả câu trả lời trước và sau thì một câu đọc quên lọc là đỏ ngay.
- Câu gợi ý cho người đọc là một khẳng định: mỗi vế ("trước 14 giờ", "nhiều nhất buổi tối") cần ca riêng cho lúc nó sai.

SOÁT LẦN CUỐI: ĐẠT
SOÁT BẢO MẬT: ĐẠT

Bộ kiểm đầy đủ: 300 PASS · 0 FAIL.

HEAD ĐÃ KIỂM: 89c8890e5
