# ANH-TAI-1 — Nút "Tải ảnh về" ở màn sửa món

<!-- Phiếu do chat POS bàn 47 soạn 06.12.2026 15:30 (main 35fc471). Máy: Claude Code · SONNET. Việc thường (giao diện) → chạy thẳng.
     Chủ quán yêu cầu 06.12 15:07: "thêm nút tải ảnh về trong phần món, nếu cần dùng ở đâu đó vào POS tải về". Chủ quán chọn tải BẢN POS ĐANG LƯU
     (POS không giữ ảnh gốc — Kho/anh.js CO_ANH = 1000: máy thu nhỏ ≤ 1000×1000 trước khi lưu; máy chủ trần 200 KB, utils/anhMon.js:7).
     CHAT ĐÃ ĐỌC (main 35fc471): client/src/pages/Kho/SanPham.jsx hàm AnhMonSua (~:80–115): ô ảnh 72×72, nút "Đổi ảnh" / "Xoá ảnh", dòng cỡ ảnh.
     Ảnh đọc công khai qua đường duongAnh = /api/pos/products/anh/<id>/<phiên bản> (server/utils/anhMon.js:14) — không cần token. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 Màn Kho › Sản phẩm › sửa món: món ĐÃ có ảnh → thêm nút **"Tải ảnh về"** cạnh "Đổi ảnh" / "Xoá ảnh" (không có ảnh → không hiện nút). Mọi người mở được màn này đều
  thấy nút (chỉ đọc, không đổi gì — không cần quyền thêm).
- A2 Bấm → trình duyệt lưu đúng tệp ảnh POS đang giữ (byte y nguyên, không vẽ lại / nén lại), tên tệp = tên món không dấu, khoảng trắng → "-", + đuôi theo loại ảnh thật
  (jpg / webp / png theo Content-Type), vd `tra-hoa-cuc.jpg`. Đang tải → nút khoá + chữ "Đang tải…"; lỗi → `baoLoiTu('tải ảnh về', err)` (không im lặng). Cách làm gợi ý:
  lấy blob từ đường ảnh → `URL.createObjectURL` → thẻ `<a download>` tạm → thu hồi URL. Gọi máy chủ qua `utils/api.js` nếu ở đó có sẵn hàm lấy blob; không có thì
  `fetch` chỉ được đặt TRONG `client/src/utils/api.js` (thêm một hàm `taiTep(url)` trả blob + loại — bánh cóc NGUONG_FETCH không được tăng).
- A3 Dòng nhỏ dưới nút / tooltip: "Bản POS đang lưu (tối đa 1000×1000)" — để chủ quán biết đây không phải ảnh chụp gốc.
- A4 Bài thử ĐỎ trên gốc (`cong_cu/thu_ANHTAI1.js`, dựng màn thật như các bài Kho): có ảnh → có nút; không ảnh → không nút; bấm → gọi đúng đường ảnh của món, tên tệp đúng
  (ca tên có dấu + khoảng trắng; ca loại webp → `.webp`); lỗi tải → báo lỗi; đang tải → nút khoá. Đột biến ≥ 1 VS + 1 BV mỗi chỗ vá (vd luôn hiện nút; tên tệp giữ dấu).
  `npm test`, `--day-du`, build dist, `/ra-soat`, `cong.js chay` ĐẠT.
- A5 Thử tay (chủ quán): mở một món có ảnh → bấm "Tải ảnh về" → ảnh lưu vào máy (điện thoại: hiện ảnh / hỏi lưu).

## KHÔNG làm
- Không lưu ảnh gốc, không đổi cách thu nhỏ / trần ảnh, không đổi máy chủ.
- Không thêm nút ở màn quầy / App.

## Phạm vi
- viec/ANH-TAI-1/**
- client/src/pages/Kho/SanPham.jsx
- client/src/pages/Kho/anh.js
- client/src/pages/Kho/chung.js
- client/src/utils/api.js
- client/src/index.css
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~50 dòng code + ~120 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa server/.
- SanPham.jsx đang được QUYEN-RA-1 / KHO-DON-VI-2 sửa ở chỗ khác — chỉ đụng hàm AnhMonSua; chat ghép lúc gộp.
