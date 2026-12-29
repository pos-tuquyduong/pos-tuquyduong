# XOA-HOAN-1 — trạng thái (chat POS bàn 54, 28.12.2026)

Dựng trên DONVI-1c (`755de2f4`). PR #290 đã gộp 29.12, nhánh đã ghép main `b4d22d27`.

## Ảnh hưởng
- ĐỔI: `DELETE /orders/:id` — đơn có khoản hoàn (hai sổ hoàn, hoặc dòng ví 'refund') → 409 `DON_DA_HOAN_TIEN`. Gồm cả đơn đã huỷ mà đã trả tiền: trước đây xoá được (GOI-1 B7c, P24 G2, P26b A3a / A3b / M4 / M6,
  P26c A1c / C2e / C2f / C2h, KHO-3a B5, giả lập KB14), chủ quán đổi luật ở T10 → sửa các ca đó sang 409, GIỮ phần kiểm ví / kho / gói / điểm không đổi.
- ĐỔI (T12, chủ quán 28.12 17:05): đơn MUA GÓI có `delivered_qty > 0` → 409 `DON_GOI_DA_LAY`. Trước đây xoá được (P26c A5h, giả lập KB23) → sửa sang 409, thêm ca "dùng Huỷ thì khách vẫn được trả đúng như xoá trước đây" (P26c A5h2: ví +180.000). Bán gói lấy ngay cũng là đã lấy → bấm nhầm thì dùng Huỷ.
- PHẢI GIỮ NGUYÊN: đơn mua gói chưa lấy lượt nào, đơn LẤY từ gói, đơn chưa hoàn, đơn huỷ không có khoản hoàn, đơn thử, 403, 404, lời chặn cũ DON_GIAO_DA_GOI_XE, GOI_DA_KET_THUC, đơn nạp, đơn sàn (đứng TRƯỚC phép mới).
- Giả lập M12 (xoá hoàn ví bất kể trạng thái) mất đường tới sau khi chặn → KB14 thêm đơn THỬ đã trả ví rồi xoá.
- Đường xoá đơn duy nhất: orders.js (`grep "DELETE FROM pos_orders"` → 1 chỗ).

- Giả lập chia 4 → 5 lượt (`LUOT`, kich_ban.js): thêm ca T12 làm `thu_gia_lap` chạm hạn 120 s (122 s máy chat; máy GitHub 98 s trước khi thêm). Đo: 95 % là trễ mô phỏng 40 ms / câu kho, không phải CPU → chia thêm lượt, KHÔNG nới hạn, không bớt kịch bản. Sau: giả lập 79 → 63 s, thu_gia_lap 122 → 106 s (212 · 0, 15 đột biến M1–M15 vẫn đỏ đúng), diễn tập khôi phục 32 · 0.

## Phát hiện (không sửa ở đây)
1. `cong_cu/thu_GIAOMA1.js` (12 ca), `thu_QUATANG1.js` (4 ca), `thu_COLY1.js` (1 ca) đỏ sẵn trên main, không nằm trong bộ kiểm: bài cũ lệch luật mới.

## Đột biến (đối chứng xanh, 14/14 BẮT)
BV-SO-DUYET BV-SO-TIEN-MAT BV-VAO-VI VS-DON-KHAC VS-DON-THU VS-MOI-DONG-VI BV-LOI-DON-HOAN-HET BV-GO-PHEP BV-MAN-TRONG-HOP BV-MAN-GOI BV-GOI-GO BV-GOI-MOT-LUOT VS-GOI-CHUA-LAY VS-GOI-DON-KHAC

SOÁT LẦN CUỐI: chat soát thay

## Báo cáo
```
VIỆC:        XOA-HOAN-1 — đơn đã hoàn tiền, đơn mua gói đã lấy một phần: chỉ huỷ, không xoá hẳn
ĐÃ SỬA:      server/hoan/duLieu.js chanXoa · server/routes/orders.js DELETE · client/src/pages/Orders.jsx lời chặn trong hộp
BÀI THỬ:     thu_XOAHOAN1 trên gốc 15 đạt · 9 hỏng → sau vá 24 · 0; năm bài cũ đổi theo luật mới đều đỏ trên gốc; gia_lap 212 · 0
ĐÃ RÀ K4:    ba nguồn tiền trả khách, một đường xoá đơn, mọi bài thử có gọi DELETE chạy lại (các bài còn đỏ đều đỏ sẵn trên DONVI-1c, ngoài bộ kiểm)
CHƯA KIỂM:   bấm trên iPhone thật; máy quầy thật
GIT:         git log --oneline -3
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 0 · BỎ 0
```
## Bài học
- KHOÁ: thêm phép chặn thì xem đột biến cũ nào mất đường tới — giả lập M12 báo SỐNG ngay sau khi chặn, phải thêm kịch bản còn đi được đường đó.


Bộ kiểm `--day-du` 29.12 03:36: PASS 286 · FAIL 0.

HEAD ĐÃ KIỂM: ae048ffa
