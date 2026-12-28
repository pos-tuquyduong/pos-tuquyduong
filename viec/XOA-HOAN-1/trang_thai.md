# XOA-HOAN-1 — trạng thái (chat POS bàn 54, 28.12.2026)

Dựng trên DONVI-1c (`4da22e21`). Gộp SAU PR #290.

## Ảnh hưởng
- ĐỔI: `DELETE /orders/:id` — đơn có khoản hoàn (hai sổ hoàn, hoặc dòng ví 'refund') → 409 `DON_DA_HOAN_TIEN`. Gồm cả đơn đã huỷ mà đã trả tiền: trước đây xoá được (GOI-1 B7c, P24 G2, P26b A3a / A3b / M4 / M6,
  P26c A1c / C2e / C2f / C2h, KHO-3a B5, giả lập KB14), chủ quán đổi luật ở T10 → sửa các ca đó sang 409, GIỮ phần kiểm ví / kho / gói / điểm không đổi.
- PHẢI GIỮ NGUYÊN: đơn chưa hoàn, đơn huỷ không có khoản hoàn, đơn thử, 403, 404, lời chặn cũ DON_GIAO_DA_GOI_XE, GOI_DA_KET_THUC, đơn nạp, đơn sàn (đứng TRƯỚC phép mới).
- Giả lập M12 (xoá hoàn ví bất kể trạng thái) mất đường tới sau khi chặn → KB14 thêm đơn THỬ đã trả ví rồi xoá.
- Đường xoá đơn duy nhất: orders.js (`grep "DELETE FROM pos_orders"` → 1 chỗ).

## Phát hiện (không sửa ở đây)
1. Xoá đơn tiền mặt CHƯA hoàn của khách có số điện thoại: hàm hoanVi cộng tiền vào ví rồi xoá dòng thu → két cũng báo thừa. Luật cũ, chủ quán chưa hỏi tới.
2. `cong_cu/thu_GIAOMA1.js` (12 ca), `thu_QUATANG1.js` (4 ca), `thu_COLY1.js` (1 ca) đỏ sẵn trên main, không nằm trong bộ kiểm: bài cũ lệch luật mới.

## Đột biến (đối chứng xanh, 9/9 BẮT)
BV-SO-DUYET BV-SO-TIEN-MAT BV-VAO-VI VS-DON-KHAC VS-DON-THU VS-MOI-DONG-VI BV-LOI-DON-HOAN-HET BV-GO-PHEP BV-MAN-TRONG-HOP

SOÁT LẦN CUỐI: chat soát thay

## Báo cáo
```
VIỆC:        XOA-HOAN-1 — đơn đã hoàn tiền chỉ huỷ, không xoá hẳn
ĐÃ SỬA:      server/hoan/duLieu.js chanXoa · server/routes/orders.js DELETE · client/src/pages/Orders.jsx lời chặn trong hộp
BÀI THỬ:     thu_XOAHOAN1 trên gốc 11 đạt · 5 hỏng → sau vá 16 · 0; năm bài cũ đổi theo luật mới đều đỏ trên gốc; gia_lap 212 · 0
ĐÃ RÀ K4:    ba nguồn tiền trả khách, một đường xoá đơn, 31 bài thử có gọi xoá đơn chạy lại
CHƯA KIỂM:   bấm trên iPhone thật; bộ kiểm --day-du hôm nay đỏ vì bài theo ngày (THU-NGAY-1), chạy lại từ 29.12
GIT:         git log --oneline -3
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 0 · BỎ 0
```
## Bài học
- KHOÁ: thêm phép chặn thì xem đột biến cũ nào mất đường tới — giả lập M12 báo SỐNG ngay sau khi chặn, phải thêm kịch bản còn đi được đường đó.

HEAD ĐÃ KIỂM: 45123e09
