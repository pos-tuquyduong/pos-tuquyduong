# BAOCAO-KHOANG-1 — trạng thái

Báo cáo › Hàng ngày (và Chiết khấu) có hàng nút chọn khoảng: Hôm nay · Hôm qua · 7 ngày · Tháng này · Tháng trước · Chọn ngày. Mọi ô bên dưới cộng đúng theo khoảng.
Chủ quán thử: mở Hôm nay → bấm "7 ngày" → bấm "Chọn ngày", chọn Từ / Đến.

## Ảnh hưởng
- ĐỔI: `GET /reports/daily` nhận thêm tu / den (tối đa 366 ngày), trả thêm tu, den (chỉ khi gửi tu); xem nhiều ngày thì không kèm danh sách đơn (màn không dùng). Màn: hàng nút thay ô ngày; tab Chiết khấu dùng chung hàng nút.
- GIỮ NGUYÊN: `?date=` và không tham số ra cùng số như trước (bộ khớp tiền, bản sao đang gọi — ca C1–C3, KHOPTIEN1/2, COMBO1c); công thức doanh thu, thực thu, hoàn; các cửa khác; mở màn vẫn là Hôm nay, Chiết khấu vẫn mở Tháng này.

```
VIỆC:        BAOCAO-KHOANG-1 — Báo cáo › Hàng ngày chọn được khoảng ngày
ĐÃ SỬA:      server/routes/reports.js /daily — khoảng tu / den; client/src/components/ChonKy.jsx (mới, dùng khoangNgay của màn Đơn); Reports.jsx — hàng nút, chỉ vẽ câu trả lời mới nhất, tải hỏng thì bỏ số cũ;
             BaoCaoHoan.jsx — nhiều ngày thì ghi cả ngày hoàn; utils/api.js; index.css; dựng lại client/dist
BÀI THỬ:     thu_BAOCAOKHOANG1 (mới, số tính tay) trên bản chưa vá ĐỎ (4 đạt · 20 hỏng) → XANH 24 · 0; thu_GIAO3 mục BK trên gốc ĐỎ (47 · 2) → XANH 58 · 0
ĐÃ RÀ K4:    grep "DATE(" trong /daily → 7 chỗ, đổi hết; grep "reports/daily" client + cong_cu → 1 chỗ màn, 6 chỗ công cụ (không đổi). Chạy lại 18 bài liên quan xanh. COLY1, HOANTIEN2b đỏ sẵn trên main (cùng số ca), không trong bộ kiểm
CHƯA KIỂM:   iPhone thật; Turso thật với khoảng dài (bấm "Tháng trước" trên quầy sau khi gộp)
GIT:         315193f4
BÀI HỌC:     KHOÁ 2 (câu trả lời về muộn không đè số khoảng mới; cách gọi cũ không thêm trường, bộ khớp tiền bắt được ở lần --day-du đầu) · NGUYÊN TẮC 0 · BỎ 0
```
Đột biến 30/30 BẮT, đối chứng xanh: BV-TONG-DON · VS-SOT-NGAY-DAU · VS-SO-GIO-THO · BV-GIAO-GOI · BV-GOI-BAN · BV-NAP · BV-BAN-CHAY · BV-HOAN · VS-HOAN-NGAY-BAN · BV-THUC-THU · BV-TRAN-NGAY · VS-TRAN-LECH · VS-TRAN-LECH-TREN · BV-DATE-CU · VS-DEN-HOM-NAY · VS-THEM-TRUONG-CU · VS-BO-DS-DON · VS-TRA-DS-DON-KHOANG · BV-MAN-GUI-KHOANG · VS-MAN-KHONG-TAI-LAI · VS-MAC-DINH · VS-CK-MAC-DINH · BV-LUOT-VE · BV-HONG-GIU-SO-CU · VS-LOI-KHONG-TAT · BV-KHOANG-NGUOC · BV-O-TRONG · VS-CHON-NGAY-MAT-KHOANG · VS-NUT-SAI-CHON · BV-DANG-XEM.

## Phát hiện
- Khung ngang ~1024: chữ tiêu đề "Báo cáo" bị hàng tab đè (có từ trước, không thuộc phiếu).
- `viec/DONVI-1c` cũng sửa `/daily` và `Reports.jsx` → việc này gộp trước, DONVI-1c ghép tay sau.

SOÁT LẦN CUỐI: chat soát thay

HEAD ĐÃ KIỂM: 315193f4
