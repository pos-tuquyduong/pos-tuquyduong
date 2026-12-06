# KHO-CHAM-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KHO-CHAM-1 · cây sạch · HEAD 50d804e · FETCH_HEAD 50d804e (bằng nhau, không kéo)
- git log --oneline -3:
```
50d804e PHIEU: KHO-CHAM-1 — chat ban 47 (tim nguyen nhan goc kho cham / anh lon treo)
bd520f9 Merge pull request #164 from pos-tuquyduong/viec/KHO-DON-VI-2
e7336f8 KHO-DON-VI-2: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM 7c4bab9f
```

## Nguyên nhân (A1) — đã tìm ra, đo được, tái hiện cục bộ
**Không phải "ô lớn" và không phải Turso:** MỌI câu kho có thân trả lời HTTP lớn hơn 64 KiB (65.536 byte) đều TREO MÃI ở phía máy chủ POS.
Ảnh WebP 52–57 KB → base64 70–76 KB trong JSON → vượt 64 KiB → treo. Ảnh 13–15 KB → base64 ~20 KB → qua. Cùng một ô nhưng nhỏ hơn thì qua;
nhiều dòng nhỏ cộng lại > 64 KiB cũng treo y hệt.

Chuỗi gây treo (file:dòng đã đọc trong lượt này):
1. `@libsql/client` 0.4.3 `lib-cjs/http.js:55` — `new HttpClient(url, authToken, intMode, config.fetch)`; không truyền `fetch` → `@libsql/hrana-client`
   `lib-cjs/http/client.js:49` dùng `isomorphic_fetch_1.fetch` = shim `@libsql/isomorphic-fetch` 0.1.12 (`node.cjs`) bọc node-fetch 2.7.0.
2. `@libsql/isomorphic-fetch/node.cjs:89` `let streamReadableToWeb = stream.Readable.toWeb ?? …` và `node.cjs:97` — constructor Response LUÔN chạy
   `this.body = streamReadableToWeb(nodeResponse.body)`: Node dựng luồng web gắn vào thân, nhận dữ liệu vào hàng đợi riêng và `pause()` luồng gốc khi
   hàng đợi đầy `readableHighWaterMark` (Node 22: 65.536 — đo `new PassThrough().readableHighWaterMark` = 65536). Không ai đọc luồng web này.
3. `@libsql/hrana-client/lib-cjs/http/stream.js:338` `await resp.json()` → `node.cjs:102` → node-fetch `consumeBody` nghe `'data'` trên CÙNG luồng
   (`node-fetch/lib/index.js:404`, thân là `res.pipe(new PassThrough$1())` dòng 1641). Luồng đã bị pause → không còn `'data'`, không `'end'` → chờ mãi.
   Không có hạn giờ nào (libsql không đặt timeout cho fetch) → yêu cầu POS treo tới khi Cloudflare / quầy / khách bỏ (15–40 s chat ảnh thấy).

Phép đo (máy này Node v22.23.5; script nháp, không trong kho):
| Thí nghiệm | Kết quả |
|---|---|
| shim fetch, thân JSON chunked: 1.000 / 10.000 / 16.000 / 20.000 / 32.000 / 50.000 B | OK 6–22 ms |
| shim fetch, thân JSON chunked: 70.000 / 100.000 B | TREO > 3.000 ms |
| shim fetch, Content-Length: 64.000 / 65.000 B → 66.000 / 70.000 / 200.000 B | OK 17 ms → TREO (ngưỡng = 65.536) |
| @libsql/client 0.4.3 THẬT + máy hrana giả: MỘT ô 20.000 / 60.000 ký tự → 66.000 / 76.000 / 200.000 / 400.000 | OK 10–16 ms → TREO |
| như trên, NHIỀU DÒNG nhỏ 30 ký tự: 400 dòng (12 KB dữ liệu) → 1.200 dòng (36 KB dữ liệu, JSON hrana ~72 KB) | OK 14 ms → TREO (không phải "ô lớn") |
| xoá `stream.Readable.toWeb` trước khi nạp shim, thân 200.000 B | OK (xác nhận cơ chế ở bước 2) |
| @libsql/client 0.4.3 với `fetch` = fetch của Node (tuỳ chọn có sẵn): ô 66.000 / 76.000 / 400.000 | OK 12 / 13 / 58 ms |
Đối chiếu production (phiếu (1), (2)): ảnh ≤ 15 KB GET 245–870 ms, ảnh 52–57 KB treo — khớp ngưỡng 64 KiB → suy ra Render chạy Node ≥ 22
(Node 18/20 ngưỡng là 16 KiB thì ảnh 15 KB cũng đã treo). CHƯA KIỂM trên Turso thật (máy không có địa chỉ / khoá kho — đúng luật).
"lau_nhat_ms 8013" của chat đo: CHƯA biết câu nào (dòng [CHAM] mới có cỡ trả lời sẽ cho biết).

## Quyết định trong việc (không cần hỏi — luật / phiếu đã có câu trả lời)
- **Sửa ở gốc bằng tuỳ chọn `fetch` CÓ SẴN của createClient 0.4.3** (phiếu A2 nêu đúng đường này) — không đổi / nâng thư viện, không thêm gói.
- **A3 (đọc theo khúc + nhớ tạm ảnh) KHÔNG làm:** phiếu ghi "nếu A1 chỉ ra ô lớn là thủ phạm"; A1 đo được thủ phạm là cỡ thân trả lời (nhiều dòng nhỏ cũng
  treo), sửa ở gốc phủ mọi câu. Các ca A4 theo A3 ("lần hai lấy từ bộ nhớ", "trần bộ nhớ") vì vậy không có. Nếu chủ quán vẫn muốn nhớ tạm ảnh (bớt đọc kho)
  → việc riêng sau, khi có số đo.
- **Hạn đọc 9 s (phiếu "vd 12 s"):** phiếu đòi "đọc lại 1 lần" và "dưới 20 s của quầy": 2 × 12 + 0,2 = 24,2 s vượt; 2 × 9 + 0,2 = 18,2 s đạt. Ghi 15 s.

## Chỗ vá → đột biến (`python3 viec/KHO-CHAM-1/dot_bien.py`, ĐỐI CHỨNG xanh: kc1 33/0 · kn1 102/0 · dsn 39/0)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| database.js `taoKetNoi` — createClient nhận `fetch: fetchKho` | BV-fetch-kho, BV-tao-ket-noi-init | N2, N1 |
| `fetchKho` truyền tín hiệu huỷ cho fetch | VS-fetch-bo-tin-hieu | T1 HUỶ THẬT |
| `fetchKho` tín hiệu đã huỷ → hạn mới (lệnh đóng luồng tới kho) | VS-tin-hieu-cu | T12 |
| `fetchKho` lời gọi ngoài query/run có hạn dự phòng | BV-han-du-phong | T9 |
| MA_MANG thêm UND_ERR_SOCKET | BV-und-err-socket | T8 |
| `HAN_KHO` = { doc 9000, ghi 15000 } | VS-han-doc-12 | H1 |
| `coHan` huỷ thật (abort) | VS-khong-huy | T1 HUỶ THẬT |
| query có hạn mặc định | BV-han-query | T1 |
| mốc mặc định đọc = 2 × hạn + chờ đầu (đọc lại ĐÚNG 1 lần) | VS-doc-lai-2-lan | T1 đọc lại ĐÚNG 1 lần |
| quá hạn vẫn đọc lại | VS-khong-doc-lai-qua-han | T2 |
| quá hạn mặc định → loiKho; Đối soát giữ KHO_QUA_HAN | VS-qua-han-tho, VS-qua-han-tho-dsn | T1, dsn B1 → lỗi 503 |
| hết mốc trước khi gửi (mặc định) → loiKho | VS-het-moc-tho | T10 |
| run có hạn + quá hạn → lời ghi | BV-han-run, VS-run-qua-han-tho | T3 |
| giao dịch: câu đầu / câu sau / commit có hạn; nemLoiGhi nhận quá hạn | BV-han-tx-cau-dau, BV-han-tx-cau-sau, BV-han-commit, VS-tx-qua-han-tho | T5, T5, T6, T5 |
| [CHAM] "trả lời lớn nhất <n> B", n = max | BV-lon-nhat-log, BV-lon-nhat-log-kn1, BV-lon-nhat-log-dsn, VS-lon-nhat-cuoi | C1, kn1 F1, dsn A2, C1 |
| products.js GET ảnh → traLoiKho | BV-route-anh-mon | T1 |
| products.js PUT /thong-tin → traLoiKho (K4) | BV-route-thong-tin | T14 |
| kho/duong.js `loiDoc` + 5 chỗ gọi | BV-loi-doc-kho, BV-loi-doc-anh-phieu, BV-loi-doc-helper-doc, BV-loi-doc-phieu, BV-loi-doc-trien-khai, BV-loi-doc-the | T11, T11, T13 ×4 |

Kết quả: TỔNG 31 đột biến · BẮT 31 · SỐNG 0 · HỎNG 0 · LẠC 0 (lượt đầy đủ) + BV-route-thong-tin BẮT (lượt riêng sau khi thêm T14). Tổng 32 đột biến.

## Phát hiện (ngoài Phạm vi — không sửa)
- Route khác bắt lỗi rồi trả 500 cố định (mất 503 KHO_MAT_KET_NOI khi kho mất kết nối / quá hạn): `server/kho/duongThe.js` (2 chỗ), `server/middleware/khachAuth.js`
  (/api/kh), `server/routes/am-thanh.js` (tiếng báo ≤ 100 KB — cùng cỡ ảnh, đã hết treo nhờ sửa gốc), `goi-nap.js`, `in.js`, `man-khach.js`, `hoaDon.js`, `loyalty.js`,
  `quang-cao.js`, `reports.js`, `backup.js`, `nd/khoaSaoLuu.js` — grep `status(500).json({ error: '` (20 chỗ / 15 file lúc đếm, trước vá products.js 2 chỗ). Đề xuất việc nhỏ:
  thêm `traLoiKho(res, e) ||` như ở đây.
- Neo đột biến cũ đổi theo: `viec/DOISOAT-NHANH/dot_bien.py` (BV-han-cau, VS-qua-han-thanh-mat-ket-noi, VS-han-mac-dinh-moi-duong, VS-het-moc-dem-rot,
  VS-moc-chi-qua-han, VS-mang-trong-luot-khong-doc-lai, VS-han-khong-moc, VS-qua-han-khong-doc-lai) neo vào dòng query cũ — nay đã thay (bộ đột biến của việc đã
  đóng, không chạy trong npm test). `viec/HOC-2b/kiem_neo.py` báo 3 neo HỎNG có sẵn từ trước (refunds.js, bat_bien.js, kiem_tra… VS-C3) — không do việc này.
- Kho nông (shallow) làm 3 bài kiểm lịch sử git đỏ oan (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2: `bad revision cbbb809`); `git fetch --unshallow` xong thì xanh.
- Nhớ tạm ảnh theo (id, phiên bản) (A3) chưa làm — có thể làm sau nếu số [CHAM] cho thấy đọc ảnh còn nặng.
