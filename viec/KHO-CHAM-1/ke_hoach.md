# KHO-CHAM-1 — kế hoạch

## Nguyên nhân (A1 — đo trước khi lập kế hoạch, chi tiết + số đo ở trang_thai.md "Nguyên nhân")
Không phải "ô lớn": MỌI câu kho có thân trả lời HTTP > 64 KiB treo mãi (một ô 66 KB treo; 1.200 dòng nhỏ, tổng JSON ~72 KB > 64 KiB cũng treo).
`@libsql/client` 0.4.3 mặc định đi node-fetch 2.7 qua shim `@libsql/isomorphic-fetch` 0.1.12: `node.cjs:97` dựng
`this.body = stream.Readable.toWeb(nodeResponse.body)` (dòng 89) cho MỌI trả lời — luồng web này nhận dữ liệu vào hàng đợi riêng, không ai
đọc, đầy `readableHighWaterMark` (65.536 byte ở Node 22) là `pause()` luồng node; hrana đọc thân bằng `resp.json()` (`hrana-client
http/stream.js:338` → `node.cjs:102` → node-fetch `consumeBody` nghe 'data' trên CÙNG luồng, `node-fetch/lib/index.js:404`) → không còn dữ liệu,
chờ mãi. Đo: bỏ `Readable.toWeb` thì 200 KB qua; cho client đi fetch của Node (tuỳ chọn `fetch`, `@libsql/core/lib-cjs/config.js:90`,
`@libsql/client/http.js:55`) thì 400 KB qua trong 58 ms. Ảnh 52–57 KB WebP → base64 70–76 KB > 64 KiB → treo; ảnh 13–15 KB → ~20 KB → qua.

## Phần 1 — kho đi fetch của Node (database.js)
- **A (chọn):** `createClient({ ...cauHinh, fetch: fetchKho })` — tuỳ chọn SẴN CÓ của bản 0.4.3, KHÔNG đổi / nâng thư viện. `fetchKho` đổi Request của
  node-fetch sang `fetch` gốc của Node (chụp lúc nạp file, trước khi index.js bọc fetch toàn cục), đọc trọn thân (đo cỡ cho [CHAM]) rồi trả
  `Response` chuẩn. Một hàm tạo kết nối `taoKetNoi` cho CẢ HAI chỗ gọi createClient (initDatabase, thayKetNoiNeuBan — K4). ~15 dòng.
- B: vá shim (gán `stream.Readable.toWeb = undefined` trước khi nạp libsql) — sửa hành vi toàn cục của Node cho mọi thư viện khác, không có
  chỗ gắn tín hiệu huỷ. Loại.
- C: nâng `@libsql/client` — phiếu cấm (dừng hỏi). Không cần vì A đủ.

## Phần 2 — mọi câu kho có HẠN, huỷ thật (database.js)
- **A (chọn):** `HAN_KHO = { doc: 9000, ghi: 15000 }` (một chỗ, có tên). `coHan(lam, ms)` tạo AbortController, chạy `lam` trong
  AsyncLocalStorage `tinHieuKho` → `fetchKho` lấy tín hiệu này; hết hạn → ném KHO_QUA_HAN rồi abort (huỷ yêu cầu HTTP thật). Lời gọi kho NGOÀI
  query/run/giao dịch (tạo bảng lúc mở máy, rollback) → `AbortSignal.timeout(HAN_KHO.ghi)`: không lời gọi nào treo mãi.
  - query: không truyền `han` → mốc mặc định: đọc `{ ms: 9000, het: 2 × 9000 + 200 }` (quá hạn → đọc lại ĐÚNG 1 lần rồi 503 lời "doc"; lỗi mạng
    nhanh vẫn đọc lại 2 lần như KET-NOI-1 vì còn mốc); ghi qua query `{ ms: 15000 }`, không gửi lại. Đối soát truyền `han` như cũ (KHO_QUA_HAN).
    MỘT vòng lặp, MỘT vị từ `conLuot` (bỏ nhánh `!han`).
  - run / câu trong giao dịch / commit: hạn 15 s, quá hạn → 503 lời "ghi", không gửi lại (nemLoiGhi + run nhận KHO_QUA_HAN).
  - Vì sao 9 s (phiếu "vd 12 s"): đọc lại 1 lần → 2 × 12 + 0,2 = 24,2 s VƯỢT 20 s của quầy; 2 × 9 + 0,2 = 18,2 s < 20 s. Ghi 15 s < 20 s.
  ~20 dòng.
- B: chỉ hạn ở fetchKho (AbortSignal.timeout cố định) — không phân đọc / ghi, không đọc lại đúng 1 lần. Loại.
- Lỗi mạng của fetch Node khác hình node-fetch (đo: đứt giữa thân → `TypeError 'terminated'`, cause `UND_ERR_SOCKET`; "fetch failed" đã có) →
  thêm mã undici vào MA_MANG (K4: đổi đường mạng → rà nhận dạng lỗi mạng). 1 dòng.
- [CHAM]: `· trả lời lớn nhất <n> B` (max byte thân trả lời kho trong yêu cầu, đo ở fetchKho). 2 dòng. Hai bài cũ khoá đúng dạng dòng
  [CHAM] (`thu_KETNOI1.js:686`, `thu_DOISOATNHANH.js:230`) sửa đúng regex đó (LUAT 6.7) — bản mới đỏ trên gốc (thiếu trường).

## Phần 3 — route ảnh trả 503 đúng lời (products.js, kho/duong.js)
- GET `/products/anh/:id/:pb` và các route ĐỌC của kho (`doc`, triển khai công thức, phiếu, ảnh phiếu, thẻ nguyên liệu) bắt lỗi rồi trả 500
  `LOI_MAY_CHU` cố định → mất 503 KHO_MAT_KET_NOI. Dùng hàm có sẵn: route đọc → `loiMayChu` (middleware/auth.js, có traLoiKho của KET-NOI-1); PUT /thong-tin → `loiGhi` (wallets.js).
  (Vòng sửa 1: bản đầu tự viết `loiDoc` — đã bỏ.) ~8 dòng.

## A3 — KHÔNG làm (điều kiện của phiếu không thoả)
Phiếu: "A3 … nếu A1 chỉ ra ô lớn là thủ phạm". A1 đo: thủ phạm là cỡ THÂN TRẢ LỜI HTTP > 64 KiB (nhiều dòng nhỏ cũng treo), không phải ô.
Sửa ở gốc (Phần 1) phủ mọi câu (ảnh món, ảnh phiếu 400 KB, danh sách dài). Đọc theo khúc + nhớ tạm = thêm ~60 dòng không cần → bỏ (tiêu chí
2 "đơn giản"). Ca A4 "lần hai lấy từ bộ nhớ / trần bộ nhớ" theo A3 nên cũng không có. Ghi Phát hiện: nhớ tạm ảnh có thể làm sau nếu đo thấy cần.

## Ca thử `cong_cu/thu_KHOCHAM1.js` (ánh xạ Nghiệm thu)
Giả lập: database.js + libsql THẬT trên kho file tạm; bắt cấu hình createClient của database.js; máy chủ hrana v2 GIẢ trên 127.0.0.1 chạy câu trên
CÙNG kho file và trả JSON hrana; `execute` của client kho chuyển qua một client HTTP THẬT (`@libsql/client` + `fetch` lấy từ cấu hình database.js).
Hạn của bài rút (doc 300, ghi 600) SAU ca so bằng hằng số thật.
- A1 (khoá nguyên nhân): N0 đối chứng thư viện mặc định treo ảnh 200 KB · N1 database.js đưa `fetch` riêng · N2 ảnh 200 KB qua route GET thật đủ byte (SHA-256)
  < 2 s · N3 trả lời nhiều dòng > 64 KiB đủ dòng · N4 ghi ảnh 270 KB base64 qua run (K5).
- A2: H1–H2 hằng số so bằng + quan hệ < 20 s · T1 GET ảnh kho treo → 503 lời đọc, gửi đúng 2 lần, thời gian trong [2×doc, 2×doc+600] · T1b mỗi yêu cầu
  treo bị đóng (huỷ thật) trước hạn + 150 ms · T2 treo lần 1 → lần 2 ra ảnh đủ byte · T3 run treo → lời ghi, gửi 1 lần, huỷ · T4 INSERT qua query treo →
  lời ghi, 1 lần · T5 câu trong giao dịch treo → lời ghi · T6 commit treo → lời ghi · T7 đứt giữa thân → đọc lại ra kết quả · T8 laLoiMang(terminated/
  UND_ERR_SOCKET) · T9 lời gọi ngoài query (client.execute trần) treo → kết thúc ≤ ghi + 300 · T10 hết hạn trước khi gửi (doc = 0) → 503 lời đọc,
  không gửi · T11 ảnh phiếu kho treo → 503 lời đọc · K5: đọc chậm ngay DƯỚI hạn → 1 lần gửi, ra kết quả; chậm ngay TRÊN hạn lần đầu → 2 lần, ra kết quả.
- [CHAM]: C1 yêu cầu 2,1 s có câu lớn rồi câu nhỏ → "trả lời lớn nhất <cỡ câu lớn> B".
- Đường song song canh: createClient 2 chỗ; query / run / tx.execute đầu / tx.execute sau / commit / rollback (fallback); route ảnh món + ảnh phiếu + đọc kho.
- Luồng hợp lệ không bị chặn (K5): câu đọc chậm dưới hạn; đọc lớn; ghi lớn; Đối soát `han` riêng (thu_DOISOATNHANH giữ nguyên); lỗi mạng nhanh
  vẫn đọc lại 2 lần (thu_KETNOI1 A1b giữ nguyên); kho file Replit (bỏ qua `fetch`).
- Đột biến VS-/BV- cho mỗi chỗ vá: `viec/KHO-CHAM-1/dot_bien.py`.

## Ngân sách
Ước ~50 dòng code (database.js ~40, products.js 1, kho/duong.js ~7) + ~300 dòng thử. Dưới ngân sách code (bỏ A3).
