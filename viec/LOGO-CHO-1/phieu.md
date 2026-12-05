# LOGO-CHO-1 — Tải logo không bao giờ làm treo màn (giới hạn thời gian chờ) — lỗi gấp ở quầy

<!-- Phiếu do chat POS bàn 46 soạn 05.12.2026 17:45 (main 493e22a0). Máy: Claude Code · SONNET. Việc thường (lỗi gấp quầy) → chạy thẳng.
     Hiện tượng thật (ảnh chủ quán 17:40, Edge trên máy Windows trạm in): Cài đặt hoá đơn quay mãi "Đang tải cài đặt...". Tab Network: mọi yêu cầu xong, RIÊNG
     `GET /api/pos/settings/store_logo` **Pending** mãi; Console không lỗi. Điện thoại cùng tài khoản mở được (đã có logo trong bộ nhớ tạm → không gọi store_logo).
     CHAT ĐÃ ĐỌC: client/src/utils/logoCache.js `fetchLogoFromAPI` — `fetch('/api/pos/settings/store_logo')` KHÔNG có thời hạn; `getLogo()` không cache → `await` nó.
     client/src/pages/InvoiceSettings.jsx:625 `await getLogo()` nằm TRONG try trước `finally { setLoading(false) }` → treo = quay mãi.
     NẶNG HƠN: client/src/pages/TramIn/index.jsx:61 `Promise.all([ordersApi.get, api.get('/settings'), getLogo()])` → máy trạm in mà logo kẹt thì MỌI lệnh in đứng.
     Orders.jsx:135 `await getLogo()`; BanHangMoi.jsx:113 dùng .then (không chặn màn). Máy chủ: server/routes/settings.js:91 GET /:key bình thường (đọc một dòng). -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 `getLogo()` (client/src/utils/logoCache.js) KHÔNG BAO GIỜ chờ quá **8 giây** (hằng số có tên): quá hạn / lỗi mạng / HTTP lỗi / JSON hỏng → huỷ yêu cầu (AbortController)
  và trả logo trong bộ nhớ tạm nếu có, không có thì `''`. Không ném lỗi ra ngoài. Lần gọi sau vẫn thử lại bình thường (không "nhớ" thất bại vĩnh viễn).
- A2 Rà K4 MỌI chỗ gọi `getLogo` / `store_logo` trong client/src (chat đếm được: InvoiceSettings.jsx:625, TramIn/index.jsx:61, Orders.jsx:135, BanHangMoi.jsx:113): mỗi chỗ
  hết treo khi logo kẹt — Cài đặt hoá đơn hiện nội dung; **trạm in vẫn in** (bill không logo) khi logo kẹt; Lịch sử đơn mở được.
- A3 Bài thử mới ĐỎ trên gốc: máy chủ giả trả `store_logo` **không bao giờ trả lời** → `getLogo()` trả về trong ≤ hạn (dùng đồng hồ giả / hạn nhỏ qua tham số mặc định, KHÔNG
  chờ 8 giây thật trong bài); có cache → trả cache; 404 / 500 / JSON hỏng → `''`; đường thường (200) → logo + ghi cache. Đột biến: bỏ hạn chờ → BẮT; nuốt cache → BẮT.
  `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT. Build `client/dist`.
- A4 Thử tay (chủ quán): trên máy Windows trạm in, Cài đặt hoá đơn mở được trong ≤ 10 giây.

## KHÔNG làm
- Không đổi máy chủ, không đổi cách lưu logo, không nén logo (nếu thấy cần → ghi Phát hiện). Không đổi giao diện.

## Phạm vi
- viec/LOGO-CHO-1/**
- client/src/utils/logoCache.js
- client/src/pages/InvoiceSettings.jsx
- client/src/pages/TramIn/index.jsx
- client/src/pages/Orders.jsx
- client/src/pages/BanHang/BanHangMoi.jsx
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~30 dòng code + ~100 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
