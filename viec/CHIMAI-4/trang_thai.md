# CHIMAI-4 — trạng thái

## Ảnh hưởng
- ĐỔI: `/api/chimai/ban` thêm một trường; thẻ "Kết nối Chi Mai" hiện thêm chữ "hệ số cỡ" (một nguồn `tinh.js`); hợp đồng bản 4.
- GIỮ NGUYÊN: số ly, doanh thu, `ma`, số dòng, 12 cửa còn lại, khoá, trần lượt; báo cáo, kho, đơn không đụng.

Đột biến 4/4 BẮT, đối chứng xanh: BV-HE-SO · VS-TRONG-LA-KHONG · VS-HE-SO-CO-KHAC · VS-QUEN-MOT-NGUON.

```
VIỆC:        CHIMAI-4 — Chi Mai đọc thêm hệ số cỡ ly
ĐÃ SỬA:      server/chimai/duLieu.js, tinh.js — /ban thêm he_so_co; HOP_DONG_CHI_MAI.md bản 4
BÀI THỬ:     trên gốc ĐỎ 5 + 1 + 2 ca (bang_chung_do.txt), sau sửa XANH 102 · 70 · 49
ĐÃ RÀ K4:    grep "he_so" server/chimai, server/kho → /cong-thuc đã nhân hệ số sẵn, chỉ /ban thiếu; vùng không đổi ghi ở Ảnh hưởng
CHƯA KIỂM:   chưa kéo thật từ app Chi Mai (chủ quán chưa tạo khoá)
GIT:         a7c31412b
BÀI HỌC:     KHOÁ 1 (ca M8b: Σ số ly × hệ số = phần kho trừ) · NGUYÊN TẮC 0 · BỎ 0
```

SOÁT LẦN CUỐI: chat soát thay

HEAD ĐÃ KIỂM: a7c31412b
