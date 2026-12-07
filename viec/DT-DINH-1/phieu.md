# DT-DINH-1 — iPhone: phần trên cùng (dưới giờ / pin) không bị mờ khi cuộn

<!-- Phiếu do chat POS bàn 47 soạn 06.12.2026 22:10 (main 4ee48ad1). Máy: Claude Code · SONNET. Việc thường (giao diện) → chạy thẳng.
     Chủ quán 06.12 21:46 (ảnh iPhone màn Đơn hàng, thanh đỏ "2 lệnh in lỗi" ở đầu): "Tôi không muốn phía trên cùng bị mờ đi".
     Trong ảnh: vùng giờ / sóng / pin là dải mờ chuyển kem → đỏ, và dòng chữ trên của thanh đỏ trạm in bị nhoè.
     CHAT ĐÃ ĐỌC (main 4ee48ad1):
     - client/index.html:5 viewport `viewport-fit=cover`; :20 `apple-mobile-web-app-status-bar-style = black-translucent` → nội dung vẽ DƯỚI thanh giờ.
     - client/src/index.css:76 `body { padding-top: env(safe-area-inset-top) }` — chỉ đẩy nội dung xuống lúc ĐẦU trang; cuộn lên thì nội dung chạy vào
       dưới thanh giờ. KHÔNG có phần tử cố định (position: fixed) nào phủ vùng tai thỏ (grep `position: fixed` + `top: 0` — chỉ có lớp phủ hộp thoại, .sidebar
       đã chừa env(...), .thong-bao-khung chừa env(...)). iOS (bản mới) làm mờ / nhoè nội dung đi dưới thanh giờ → đúng cảnh trong ảnh.
     - components/ThanhTramIn.jsx:37 thanh đỏ không sticky (cuộn theo trang).
     CHAT CHƯA KIỂM được trên iPhone thật — đây là giả thuyết có căn cứ code; chủ quán thử tay ở A4. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 Một **dải cố định, nền đặc** phủ đúng vùng tai thỏ / thanh giờ: `position: fixed; top: 0; left: 0; right: 0; height: env(safe-area-inset-top)`, nền = màu nền
  của quán (`var(--kem)`, khớp `theme-color` #FEF7ED), không trong suốt, không blur, `pointer-events: none`. Một luật CSS ở `client/src/index.css` (vd `body::before`),
  không thêm thành phần React. Máy tính / Android: env() = 0 → dải cao 0, không đổi gì.
- A2 Thứ tự lớp: dải nằm TRÊN nội dung trang + thanh trái + thanh trạm in, nhưng KHÔNG che hộp thoại / lớp phủ đang mở hơn thế (đọc z-index hiện có: .thong-bao-khung
  10000, .hoi-pin-nen 9500, hộp thoại nội dòng 1000–1200…) — chọn số và ghi lý do trong trang_thai.md. Lớp phủ tối của hộp thoại phủ cả vùng trên như hôm nay thì được.
- A3 Bài thử ĐỎ trên gốc (`cong_cu/thu_DTDINH1.js`): đọc index.css ĐÃ BUILD trong client/dist — có luật fixed top 0 cao env(safe-area-inset-top) nền đặc (không
  `transparent` / rgba alpha < 1 / backdrop-filter); ca: luật cũ body padding-top env(...) vẫn còn (không mất chỗ cho nội dung đầu trang). Đột biến: bỏ dải → BẮT;
  nền rgba(…,0.5) → BẮT; height 0 cứng → BẮT. `npm test`, build dist, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A4 Thử tay (chủ quán, iPhone, mở từ biểu tượng trên màn hình chính như mọi khi): vào Đơn hàng, cuộn lên xuống → vùng giờ / pin là nền kem đặc, chữ thanh đỏ
  không còn nhoè. Nếu vẫn mờ: chụp ảnh gửi chat (khi đó chat cân nhắc đổi status-bar-style sang "default" — phải gỡ và thêm lại biểu tượng, nên KHÔNG làm trong việc này).

## KHÔNG làm
- Không đổi client/index.html (meta status-bar-style / viewport) — đổi meta buộc chủ quán gỡ & thêm lại app trên màn hình chính. Ghi Phát hiện nếu thấy cần.
- Không đổi Layout.jsx / ThanhTramIn.jsx / menu (việc khác đang sửa).

## Phạm vi
- viec/DT-DINH-1/**
- client/src/index.css
- client/dist/**
- cong_cu/thu_DTDINH1.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~10 dòng CSS + ~80 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
