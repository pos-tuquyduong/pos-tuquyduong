# BAN-THAT-1b — trạng thái

## Ảnh hưởng
- ĐỔI: ở phần đơn thật giữa lúc test, đầu màn không còn dải nào; nút "Quay lại test" ở cuối menu (thanh trái, ngăn "Thêm") và ở trang Trạng thái quán.
- GIỮ NGUYÊN: máy chủ, cách chọn kho, dải vàng lúc test, chặn quay lại khi còn khách chờ quét QR, màn khách, ngày thường không thấy gì mới.

## Chỗ vá → đột biến
- BV-DAI-XANH-TRO-LAI · BV-GIU-DAI-VANG · BV-MENU-MAT-NUT · BV-DIEN-THOAI-MAT-NUT · BV-NGAN-KHONG-DONG · BV-TRANG-MAT-NUT · BV-NUOT-LOI-MANG · BV-BO-HOI-CHUA-LUU · BV-TU-TAT-IM-LANG · BV-BO-CHAN-QR · VS-CHAN-MAI · VS-NUT-HIEN-LUC-TEST · VS-NUT-HIEN-NGAY-THUONG

Đột biến 13/13 BẮT, đối chứng xanh.

## Soát độc lập
ĐẠT. Nêu 1 vừa (bài thử K13 xanh oan), 3 nhẹ: đã sửa hết (dựng menu thật; báo khi test vừa tự tắt; nút xuống cuối danh sách; hỏi trước khi màn còn thay đổi chưa lưu).

## Phát hiện (chưa làm)
- Giỏ đang soạn ở phần đơn thật mất khi bấm "Quay lại test" (có từ BAN-THAT-1, màn Bán hàng không hỏi khi rời).

```
VIỆC:        BAN-THAT-1b — bỏ dải xanh "ĐƠN THẬT", nút Quay lại test vào menu
ĐÃ SỬA:      DaiTest.jsx, Layout.jsx, BanThat.jsx, index.css; dựng lại client/dist
BÀI THỬ:     thu_BANTHAT1.js trên code gốc → ĐỎ 10 ca (K12–K17); sau sửa → 117 XANH
ĐÃ RÀ K4:    grep "dai-test-that", "NutVeTest" → hết chỗ cũ, 3 chỗ gắn nút; vùng KHÔNG đổi ghi ở Ảnh hưởng
CHƯA KIỂM:   iPhone, iPad thật
GIT:         d30ac81c8
BÀI HỌC:     KHOÁ 0 · NGUYÊN TẮC 0 · BỎ 1 (dò chuỗi không thay được dựng màn — đã có ở K3)
```

Bộ kiểm đầy đủ trên d30ac81c8: 294 PASS · 0 FAIL.

SOÁT LẦN CUỐI: chat soát thay

HEAD ĐÃ KIỂM: d30ac81c8
