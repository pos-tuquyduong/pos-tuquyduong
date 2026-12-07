# NHAN-RO-1 — kế hoạch

Việc thường (chỉ đổi CHỮ hiển thị) → chạy thẳng, không chờ duyệt (phiếu).

## Phần 1 — khối trang món Kho (A1)
- **A (chọn):** sửa chữ tại chỗ: `Kho/ThongTinKhach.jsx` (tiêu đề h3 + nút gập + một hằng `DONG_NHO` dùng hai nơi), `components/ThongTinMon.jsx`
  (một bảng `GOI_Y` + hàm `goiY(o)` vẽ một dòng nhỏ trong MỖI ô `data-o`), `CaiDat/NhomGiaBan.jsx` (dòng chỉ đường). 3 file, ~15 dòng.
- **B:** tách khối gợi ý thành component riêng `components/GoiYO.jsx` → thêm 1 file, ~25 dòng, không lợi gì (chỉ một nơi dùng). Bỏ.
- Gợi ý từng ô chỉ ghi điều ĐÚNG (đọc `HOP_DONG_API_KH.md` v4 · v37 · v42 + code thẻ ⓘ `NutThongTin` ở `ThongTinMon.jsx`):
  mô tả ngắn / thành phần / công dụng / hợp thể chất = trên web + thẻ ⓘ ở quầy (NutThongTin vẽ đúng 5 thứ này);
  nhu cầu = khách lọc món theo nhu cầu trên web (câu đang có ở `CaiDat/NhuCau.jsx`) + thẻ ⓘ; giới thiệu dài = chỉ web, giữ xuống dòng (v42);
  link YouTube = chỉ web, nút xem video (v42: "App ẩn nút xem video"). KHÔNG ghi vị trí trên trang web (hợp đồng không nói — không bịa).

## Phần 2 — rà soát (A2), chỉ màn NGOÀI bản mẫu đã chốt
Chọn các chỗ mà tiêu đề không nói dùng làm gì / hiện ở đâu (đã đọc từng thẻ Cài đặt + trang món Kho; thẻ có dòng mô tả rõ thì để nguyên):
Kho › món: Cách pha · Ghi chú nhanh · ô ảnh; Cài đặt: Topping · Nhu cầu (2 tiêu đề) · Chương trình · Điểm thưởng (câu "không nằm trong code").
- **A (chọn):** thêm 2–6 chữ vào tiêu đề / một dòng nhỏ. 8 file, ~12 dòng.
- **B:** đổi cả tên nút ở Quản lý (`QuanLy/menu.js`) → phải sửa 2 bài cũ khoá tên (`thu_CT1a`, `thu_GIAODIEN2`), không thêm rõ nghĩa đáng kể. Bỏ — ghi đề xuất.
- Màn bản mẫu (Bán hàng, Đơn, In bill & tem, Trạm in, Màn khách, Khách hàng): KHÔNG sửa, liệt kê "Đề xuất cho màn đã chốt" trong `trang_thai.md`.

## Ca thử ↔ nghiệm thu (bài `cong_cu/thu_NHANRO1.js`, không dùng trình duyệt → số ca cố định)
| Nghiệm thu | Ca |
|---|---|
| A1 tiêu đề + dòng nhỏ | N1a, N1b (món chưa lưu), N2a, N2b (gập), N2c (mở) |
| A1 gợi ý mỗi ô | N3 × 7 ô (gợi ý nằm TRONG ô `data-o`), N4 nhu cầu ẩn "(đang ẩn trên web)" |
| A1 dòng chỉ đường NhomGiaBan | N6 NhomGiaBan + bài cũ `thu_THONGTINMON1.js` D6b (sửa đúng dòng khoá chữ cũ — LUAT §6 mục 8) |
| A2/A3 mỗi chữ mới đúng file, chữ cũ hết (bỏ chú thích; chữ trong nhánh `{false && …}` không tính — soát lần 1, 2) | N6 × 8 (dò chuỗi) + N9a, N9b (DỰNG thật ToppingToiDa, KhoiCachPha — soát lần 3) |
| A2 một màn một cách gọi: màn vốn gọi "App" không lẫn "web" (soát lần 2) | N8 × 5 |
| A4 chữ cũ không còn (trừ chú thích) | N5a, N5b |
| A4 không đụng màn đã chốt | N7a DANH SÁCH TRẮNG: trong client/src + ban_mau_pos chỉ 10 file của việc khác cha commit PHIEU; N7b đoạn từ dòng import đầu tới hết NutThongTin (soát lần 4). Chỉ chạy trên máy việc, nhánh viec/NHAN-RO-1 — cổng PR trên GitHub bỏ qua N7 (`tu_chay/cong.js:23` lọc GITHUB_*, HEAD tách rời — soát lần 4); trên nhánh thiếu lịch sử → ĐỎ; ngoài nhánh → bỏ qua, nói rõ (soát lần 3) |
| A3 bài cũ khoá chữ cũ | `thu_THONGTINMON1.js` D4b (+ bộ chọn tiêu đề), D6b |
Đường song song (K4): chữ cũ còn ở chú thích `utils/thongTinMon.js` (ngoài Phạm vi `client/src/utils/` → Phát hiện), `SanPham.jsx` import (đã sửa chú thích).
Vòng sửa 2 (soát lần 2): chữ mới theo cách gọi SẴN CÓ của màn ("App" ở Kho món / Cài đặt App khách hàng / Chương trình); chỉ khối chủ quán đặt tên
gọi "web" (dòng nhỏ nối "web / App Tứ Quý Đường"). Bài cũ `thu_KHOTOPPINGHIEN1.js` trả về nguyên gốc. Đặt một tên cho mọi màn → chủ quán chốt (Phát hiện).
Luồng hợp lệ không bị chặn (K5): không đổi hành vi — form vẫn lưu / khoá như cũ (bài cũ `thu_THONGTINMON1.js` D1–D4f xanh nguyên).
