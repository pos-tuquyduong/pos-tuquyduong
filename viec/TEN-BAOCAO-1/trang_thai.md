# TEN-BAOCAO-1 — trạng thái

```
VIỆC:        TEN-BAOCAO-1 — nút "Hôm nay" đổi tên thành "Báo cáo"
ĐÃ SỬA:      client/src/pages/QuanLy/menu.js — tên mục /hom-nay ở thanh bên máy tính và thanh dưới điện thoại; server/utils/danhSachQuyen.js — chữ chỉ đường "Báo cáo › Đối soát"; dựng lại client/dist
BÀI THỬ:     thu_BH2, thu_GIAODIEN1, thu_GIAODIEN5, thu_DONGOP1: trên gốc ĐỎ (3 · 2 · 2 · 1), sau sửa XANH hết
ĐÃ RÀ K4:    grep "Hôm nay" client/src server → còn lại là nút chọn NGÀY (ChonKy, Orders, BaoCaoSan, NhatKyHoatDong) và chú thích: giữ nguyên. KHÔNG đổi: đường /hom-nay, quyền view_reports, thứ tự, biểu tượng
CHƯA KIỂM:   nhìn trên điện thoại thật
GIT:         cec2d79d
BÀI HỌC:     KHOÁ 0 · NGUYÊN TẮC 0 · BỎ 0
```

SOÁT LẦN CUỐI: chat soát thay

HEAD ĐÃ KIỂM: cec2d79d

Đột biến 5/5 BẮT, đối chứng xanh: BV-TEN-CU · VS-SOT-DIEN-THOAI · VS-SOT-MAY-TINH · VS-DOI-DUONG · VS-MAT-QUYEN.
