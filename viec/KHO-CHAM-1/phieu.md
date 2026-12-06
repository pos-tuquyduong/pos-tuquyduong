# KHO-CHAM-1 — Tìm nguyên nhân gốc: máy chủ chậm / treo khi đọc kho Turso (ảnh món lớn treo, lời gọi > 20 giây)

<!-- Phiếu do chat POS bàn 47 soạn 06.12.2026 16:00 (main bd520f9). Máy: Claude Code · OPUS. Việc hạ tầng → chạy thẳng, TRỪ đổi thư viện (dừng hỏi).
     Chủ quán 06.12 15:50: "lỗi là do đâu? cần tìm nguyên nhân gốc để xử lý" (về câu hỏi HAN-CHO-1: lời gọi quầy > 20 giây).
     BẰNG CHỨNG chat đã có:
     (1) Thư chat ảnh `claude/LOI_ANH_MON_1000_GUI_POS_06122026.md`: PUT ảnh WebP 1000×1000 (52–57 KB) trả 200, rồi GET /api/pos/products/anh/<id>/<pb> TREO 15–40 s,
         nhiều lần, món 11 / 12 / 23 / 24; cùng ảnh thu về 400×400 (13–15 KB) → GET 200 trong 0,5 s. Ảnh lưu base64 trong MỘT ô TEXT (pos_anh_mon.du_lieu, ~70–76 KB).
     (2) Chat đo trên production 06.12 15:45 (/api/pos/health ket_noi, máy chủ khởi động lại 15:17): cham.so_lan 5, lau_nhat_ms 8013 (15:38:44), rot 1 (đọc lại đạt).
         Ảnh món hiện có (≤ 15 KB) GET 245–870 ms, Content-Length đúng, Cloudflare DYNAMIC.
     (3) server/database.js:1499–1520 (KET-NOI-1): "libsql không đặt hạn giờ cho fetch" — @libsql/client ^0.4.0 đi node-fetch 2.7 (@libsql/isomorphic-fetch);
         một kết nối treo là treo mãi; chỉ lượt Đối soát có `han` (DOISOAT-NHANH B1, "CHỈ THÔI CHỜ").
     (4) Ảnh hoá đơn phiếu nhận (kho_anh_phieu, ≤ 400 KB, server/kho/anhPhieu.js:36) đọc CÙNG kiểu một ô lớn — chưa ai thử có treo không. -->

**Không chờ duyệt** — làm hết; DỪNG HỎI nếu cách sửa cần đổi / nâng thư viện (`@libsql/client`) hoặc đổi cấu trúc bảng.

## Nghiệm thu
- A1 **Tìm ra nguyên nhân** ảnh ~70 KB treo (ghi vào `trang_thai.md` mục "Nguyên nhân" kèm file:dòng của thư viện trong node_modules đã đọc + phép đo). Gợi ý dò theo thứ tự:
  cách @libsql/client 0.4 (hrana HTTP qua node-fetch 2.7) đọc thân trả lời lớn / nén / keep-alive; giới hạn cỡ ô hoặc cỡ trả lời của Turso; Express `send(Buffer)`.
  Giả lập cục bộ (file libsql) nếu KHÔNG treo thì ghi rõ "chỉ tái hiện được trên Turso" và chuyển sang A2–A3 (không đoán thành sự thật — K1).
- A2 **Không lời gọi nào treo mãi:** mọi câu kho có HẠN (hằng số có tên, vd 12 s đọc / 15 s ghi — đặt dưới hạn 20 s của quầy HAN-CHO-1) ở MỘT chỗ (`database.js`, cửa kho).
  Quá hạn: câu ĐỌC ngoài giao dịch → đọc lại 1 lần rồi 503 `KHO_MAT_KET_NOI` lời "doc"; câu GHI / trong giao dịch → 503 lời "ghi" ("chưa biết đã ghi chưa") — đúng luật KET-NOI-1, không
  gửi lại câu ghi. Huỷ thật yêu cầu fetch (AbortController qua tuỳ chọn `fetch` của createClient nếu bản 0.4 có; không có → ghi Câu hỏi, đề xuất cách, DỪNG trước khi đổi thư viện).
  Dòng `[CHAM]` thêm cỡ trả lời lớn nhất (byte) của yêu cầu — không SQL, không dữ liệu khách.
- A3 **Ảnh món / ảnh phiếu không phụ thuộc một ô lớn** nếu A1 chỉ ra ô lớn là thủ phạm: đọc theo khúc (`substr(du_lieu, i, N)`, N ≤ 32.768) ghép lại ở máy chủ, KHÔNG đổi cấu trúc bảng,
  KHÔNG đổi đường dẫn / hợp đồng; và nhớ tạm trong bộ nhớ theo (id, phiên bản) (ảnh bất biến theo phiên bản) có trần tổng (hằng số có tên). Áp cho cả `kho_anh_phieu`
  và mọi chỗ đọc ô ảnh lớn (grep `du_lieu` — K4).
- A4 Bài thử ĐỎ trên gốc (`cong_cu/thu_KHOCHAM1.js`): câu kho treo (kho giả không trả lời) → yêu cầu kết thúc ≤ hạn + 503 đúng lời đọc / ghi; câu đọc treo lần 1 → đọc lại đạt; câu ghi treo
  KHÔNG gửi lại; ảnh 200 KB qua giả lập trả đủ byte (so băm) và lần hai lấy từ bộ nhớ; trần bộ nhớ ảnh (ca ngay trên / ngay dưới). Đột biến VS + BV mỗi chỗ vá.
  `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A5 Thử tay sau khi gộp (chat làm): chat ảnh gắn lại ảnh 1000×1000 → GET < 2 s; /api/pos/health `cham.lau_nhat_ms` sau 1 ngày bán.

## KHÔNG làm
- Không đổi luật tiền, không thêm mã chống trùng (việc CHONG-TRUNG-1). Không đổi hạn 20 s của quầy (HAN-CHO-1).

## Phạm vi
- viec/KHO-CHAM-1/**
- server/database.js
- server/ketNoiKho.js
- server/index.js
- server/routes/products.js
- server/utils/anhMon.js
- server/kho/anhPhieu.js
- server/kho/duong.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~150 dòng code + ~250 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không (cần thì DỪNG hỏi)

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không ghi địa chỉ kho / token vào log hay hồ sơ.
