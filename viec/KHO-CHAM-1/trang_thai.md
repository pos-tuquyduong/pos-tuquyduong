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

## Chỗ vá → đột biến (`python3 viec/KHO-CHAM-1/dot_bien.py`, ĐỐI CHỨNG xanh: kc1 35/0 · kn1 102/0 · dsn 39/0)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| database.js `taoKetNoi` — createClient nhận `fetch: fetchKho` | BV-fetch-kho, BV-tao-ket-noi-init | N2, N1 |
| `fetchKho` truyền tín hiệu huỷ cho fetch | VS-fetch-bo-tin-hieu | T1 HUỶ THẬT |
| `fetchKho` tín hiệu đã huỷ → hạn mới (lệnh đóng luồng tới kho) | VS-tin-hieu-cu | T12 |
| `fetchKho` lời gọi ngoài query/run có hạn dự phòng = hạn GHI | BV-han-du-phong, VS-han-du-phong-doc | T9, T9 |
| `fetchKho` chuyển tiếp header (khoá kho `Authorization`) | VS-bo-header | T15 |
| `fetchKho` giữ mã trạng thái (trang 502 → SERVER_ERROR → đọc lại) | VS-status-200 | T16 |
| MA_MANG thêm UND_ERR_SOCKET | BV-und-err-socket | T8 |
| `HAN_KHO` = { doc 9000, ghi 15000 } | VS-han-doc-12 | H1 |
| `coHan` huỷ thật (abort) | VS-khong-huy | T1 HUỶ THẬT |
| query có hạn mặc định | BV-han-query | T1 |
| query: câu GHI lấy hạn GHI (không lấy hạn đọc) | VS-ghi-query-han-doc | T4 |
| mốc mặc định đọc = 2 × hạn + chờ đầu (đọc lại ĐÚNG 1 lần) | VS-doc-lai-2-lan | T1 đọc lại ĐÚNG 1 lần |
| quá hạn vẫn đọc lại | VS-khong-doc-lai-qua-han | T2 |
| quá hạn mặc định → loiKho; Đối soát giữ KHO_QUA_HAN | VS-qua-han-tho, VS-qua-han-tho-dsn | T1, dsn B1 → lỗi 503 |
| hết mốc trước khi gửi (mặc định) → loiKho | VS-het-moc-tho | T10 |
| run có hạn + quá hạn → lời ghi | BV-han-run, VS-run-qua-han-tho | T3 |
| giao dịch: câu đầu / câu sau / commit có hạn; nemLoiGhi nhận quá hạn | BV-han-tx-cau-dau, BV-han-tx-cau-sau, BV-han-commit, VS-tx-qua-han-tho | T5, T5, T6, T5 |
| [CHAM] "trả lời lớn nhất <n> B", n = max | BV-lon-nhat-log, BV-lon-nhat-log-kn1, BV-lon-nhat-log-dsn, VS-lon-nhat-cuoi | C1, kn1 F1, dsn A2, C1 |
| products.js GET ảnh → `loiMayChu` (middleware/auth.js, có traLoiKho) | BV-route-anh-mon | T1 |
| products.js PUT /thong-tin → `loiGhi` (wallets.js) (K4) | BV-route-thong-tin | T14 |
| kho/duong.js 5 catch đọc → `loiMayChu` (vòng sửa 1 bỏ `loiDoc` tự viết) | BV-loi-doc-anh-phieu, BV-loi-doc-helper-doc, BV-loi-doc-phieu, BV-loi-doc-trien-khai, BV-loi-doc-the | T11, T13 ×4 |

Kết quả (sau vòng sửa 2, lượt đầy đủ): TỔNG 35 đột biến · BẮT 35 · SỐNG 0 · HỎNG 0 · LẠC 0. Sau khi thêm N5 / N6: lượt đầy đủ 34 BẮT · 1 LẠC
(VS-bo-header làm bài SẬP ở câu dọn của N6 — 401 ném ra) → dọn qua coHanNgoai (96f62103) → chạy riêng VS-bo-header: BẮT ở T15. Tổng 35/35 BẮT. Vòng sửa 1 bỏ BV-loi-doc-kho (hàm `loiDoc` không còn), thêm VS-bo-header,
VS-status-200; vòng sửa 2 thêm VS-ghi-query-han-doc, VS-han-du-phong-doc.

## Phát hiện (ngoài Phạm vi — không sửa)
- Route khác bắt lỗi rồi trả 500 cố định (mất 503 KHO_MAT_KET_NOI khi kho mất kết nối / quá hạn): `server/kho/duongThe.js` (2 chỗ), `server/middleware/khachAuth.js`
  (/api/kh), `server/routes/am-thanh.js` (tiếng báo ≤ 100 KB — cùng cỡ ảnh, đã hết treo nhờ sửa gốc), `goi-nap.js`, `in.js`, `man-khach.js`, `hoaDon.js`, `loyalty.js`,
  `quang-cao.js`, `reports.js`, `backup.js`, `nd/khoaSaoLuu.js` — grep `status(500).json({ error: '` (20 chỗ / 15 file lúc đếm, trước vá products.js 2 chỗ). Đề xuất việc nhỏ:
  đổi sang `loiMayChu` (đọc) / `loiGhi` (ghi) có sẵn như ở đây.
- Neo đột biến cũ đổi theo: `viec/DOISOAT-NHANH/dot_bien.py` (BV-han-cau, VS-qua-han-thanh-mat-ket-noi, VS-han-mac-dinh-moi-duong, VS-het-moc-dem-rot,
  VS-moc-chi-qua-han, VS-mang-trong-luot-khong-doc-lai, VS-han-khong-moc, VS-qua-han-khong-doc-lai) neo vào dòng query cũ — nay đã thay (bộ đột biến của việc đã
  đóng, không chạy trong npm test). `viec/HOC-2b/kiem_neo.py` báo 3 neo HỎNG có sẵn từ trước (refunds.js, bat_bien.js, kiem_tra… VS-C3) — không do việc này.
- Kho nông (shallow) làm 3 bài kiểm lịch sử git đỏ oan (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2: `bad revision cbbb809`); `git fetch --unshallow` xong thì xanh.
- Nhớ tạm ảnh theo (id, phiên bản) (A3) chưa làm — có thể làm sau nếu số [CHAM] cho thấy đọc ảnh còn nặng.

## Soát độc lập — vòng 1 (agent /ra-soat, nguyên văn)
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
 1. server/database.js:1603 + :1607 (fetchKho dựng lại yêu cầu và trả lời: method, headers, body, status) · cong_cu/thu_KHOCHAM1.js:75-110 (máy hrana giả
    bỏ qua mọi header, không bao giờ trả mã khác 200) — Tầng K3: mình thử trên bản sao HEAD trong thư mục nháp.
    (a) Đột biến bỏ `headers: [...yc.headers]` → bài 33 đạt · 0 hỏng (SỐNG). Trên production mọi câu tới Turso sẽ mất `Authorization: Bearer` → 401 → quầy chết hẳn.
    (b) Đột biến `status: tl.status` → `status: 200` → 33/0 (SỐNG). Trang 502/503/504 của Turso sẽ không còn thành SERVER_ERROR cause.status
        (laLoiMang database.js:1519-1520) → mất đọc lại và mất 503 của KET-NOI-1. thu_KETNOI1.js chỉ dựng lỗi bằng tay (A1h dòng 255-257), không có ca 502 ở tầng HTTP.
    Code HIỆN TẠI đúng: mình chạy fetchKho thật với máy giả → header nhận được "Bearer gia_tri_thu"; khi máy giả trả 502 → code=SERVER_ERROR, cause.status=502, laLoiMang=true.
    Lỗ nằm ở bài thử, đúng dòng mà mọi câu production đi qua. Cần thêm: ca máy giả ghi header authorization (client tạo kèm authToken) +
    ca máy giả trả 502 text/plain → câu đọc được đọc lại; kèm đột biến VS-bo-header, VS-status-200. — K3 (đột biến "nới" chỗ dựng lại yêu cầu chưa có).
 2. viec/KHO-CHAM-1/trang_thai.md — không có dòng nào ghi kết quả `npm test`, `--day-du`, `node tu_chay/cong.js chay` (grep "npm test|day-du|cong.js" chỉ ra
    dòng 79 nói chuyện khác). Phiếu A4 (phieu.md:29) đòi, LUAT_XAY_APP §6.3 bắt ghi vào trang_thai.md. — K6.
 3. server/kho/duong.js:56 `loiDoc` viết lại đúng hàm có sẵn `loiMayChu` (server/middleware/auth.js:26-30: traLoiKho || log + 500 LOI_MAY_CHU).
    duong.js:19 đã require '../middleware/auth' rồi. Tương tự products.js:477 (GET ảnh) dùng được loiMayChu; products.js:281 (PUT /thong-tin, route GHI)
    dùng được `loiGhi` như cả chục route ghi khác cùng file (products.js:94…464). loiGhi còn cho thêm 409 KHO_BAN và lời 500 "xem lại đã ghi chưa", hợp với câu ghi hơn.
    Trái "dùng lại cái đã có" / "một quy tắc — một hàm" (LUAT §1.3, §2). — K4/C15 (nhẹ, không đổi hành vi 503).
 4. viec/KHO-CHAM-1/ke_hoach.md trích `@libsql/core/config.js:27`. Dòng 27 là nhánh `:memory:`; nhánh URL truyền `fetch` ở dòng 90. — K1 (nhẹ, chỉ ở kế hoạch).
    Các trích dẫn khác đã đối chiếu, đều khớp: client http.js:55 · hrana-client http/client.js:49 · isomorphic-fetch node.cjs:89/97/102 · hrana stream.js:338 ·
    node-fetch lib/index.js:404 (lắng nghe 'data'), 1641 (PassThrough) · index.js:16 nạp database trước dòng 19 bọc fetch.
NGHI NGỜ:
 - Nâng cấp dữ liệu (nang_cap/chay.js qua beginTransaction/query) và tạo bảng lúc mở máy (database.js:54-1449, `db.execute` trần, nay dùng hạn dự phòng
   AbortSignal.timeout 15 s) giờ có trần 15 s mỗi câu. Trước đây không có. Một bước nâng cấp nặng sau này (CREATE TABLE _sao_luu AS SELECT, hoặc UPDATE
   cả bảng đơn) mà quá 15 s → nangCapHong → mọi đường kho trả 503. Một câu tạo bảng quá 15 s → index.js:244-246 process.exit(1). Không có ca nào cho các luồng này (K5).
   Với cỡ dữ liệu hiện nay thì rủi ro thấp; nên ghi vào Phát hiện.
 - HAN_KHO được xuất ra dạng object sửa được (database.js:1595, :1784). Bài thử dựa vào chỗ này (thu_KHOCHAM1.js:177), nhưng module nào cũng đổi được hạn production. Có thể Object.freeze rồi để bài thử tự đổi.
 - Trong cùng một giao dịch, nếu có câu gửi song song (Promise.all) thì câu sau đi chung yêu cầu HTTP của câu trước, trong ngữ cảnh tín hiệu của câu trước
   (hrana stream.js:187-226, 270). Hiện chưa thấy route nào làm vậy, mình chưa rà hết.
 - A3 / ca nhớ tạm: lý do bỏ A3 đứng được theo chữ "nếu A1 chỉ ra ô lớn là thủ phạm" (phieu.md:24). Mình tự đo lại: shim isomorphic-fetch,
   thân 65.000 B → OK 15 ms; 70.000 B → TREO. Ngưỡng là cỡ thân trả lời, không phải ô. Nhưng A4 (phieu.md:27-28) ghi hai ca "lần hai lấy từ bộ nhớ" và
   "trần bộ nhớ ảnh ngay trên / ngay dưới" mà KHÔNG kèm điều kiện. Máy tự quyết, không ghi `## Câu hỏi`. Chat cần xác nhận rõ.
NGHIỆM THU:    3/5 mục có bằng chứng · mục thiếu: A4 (thiếu bản ghi kết quả npm test / --day-du / cong.js chay trong trang_thai.md; thiếu 2 ca nhớ tạm, phụ thuộc
               A3, chưa có câu duyệt của chat) · A5 (thử tay sau gộp — chat làm, chưa tới lượt)
   - A1 CÓ: trang_thai.md "Nguyên nhân", có file:dòng node_modules và bảng đo; khoá bằng bài thử N0 (dòng 182-183: thư viện mặc định treo), N2/N3/N4. Mình tự tái hiện được ngưỡng.
   - A2 CÓ: HAN_KHO một chỗ (database.js:1595); query (1631-1659), run (1680-1696), giao dịch / commit (1739, 1743, 1766), hạn dự phòng (1602). Ca H1-H2, T1-T14, C1.
     Bỏ "vd 12 s" lấy 9 s có lý do: 2 × 9 + 0,2 = 18,2 < 20; đột biến VS-han-doc-12 bị bắt.
   - A3 KHÔNG LÀM, có lý do đo được (xem NGHI NGỜ). Mình tính là "đã giải trình", không tính là thiếu; chat duyệt.
   - A4 THIẾU một phần: mình tự chạy bài thử, kết quả khớp bang_chung_do.txt (đỏ trên gốc 2 đạt · 31 hỏng; xanh HEAD 33/0). Đột biến 32/32 BẮT. `npm test` 178/0
     (1 cảnh báo có từ trước, ở packages.js:196). Nhưng hồ sơ chưa ghi các cổng; --day-du và cong.js mình chưa chạy; ca nhớ tạm không có.
   - A5: sau gộp.
CÁC MỤC SOÁT KHÁC:
   - K3: bài kiểm hành vi (treo / 503 / thời gian / số lần gửi / đóng kết nối), không dò marker. N1 (thu_KHOCHAM1.js:184) là phép dạng marker
     (typeof fetch), nhưng N2-N4 kiểm hành vi qua chính fetch đó. Lỗ còn lại là mục LỖI 1.
   - K4: grep createClient → chỉ database.js:16 (import) + 1609 taoKetNoi, dùng ở 31 và 1723; ketNoiKho.js không tạo client. db.execute ngoài query/run
     ~150 chỗ, đều ở tạo bảng lúc mở máy → hạn dự phòng 15 s. tx.execute/commit: 1739, 1743, 1766 có hạn; rollback (1767) đi hạn dự phòng. doCau chỉ còn trong chayKho.
     catch trả 500 cố định: products.js 283 và 479 đã chèn traLoiKho; 33, 182, 234 trả err.message nên mocLoiKho tự đổi thành 503. kho/duong.js: 5 chỗ
     đọc → loiDoc; các chỗ ghi → loiGhi. Toàn server còn 20 chỗ `status(500).json({ error: '` ngoài Phạm vi — đã ghi Phát hiện.
   - K5: đọc chậm ngay dưới hạn (T2 K5), ngay trên hạn (T2), đọc lớn (N2, N3), ghi lớn (N4), Đối soát `han` riêng (dsn 39/0, VS-qua-han-tho-dsn bắt),
     lỗi mạng nhanh vẫn đọc lại 2 lần (kn1 102/0), kho file Replit (bài chạy trên kho file). Không thấy luồng bị chặn oan, trừ phần NGHI NGỜ về nâng cấp / mở máy.
   - Đường tiền: diff không đụng trường tiền nào. trongGiaoDich (wallets.js:183-193) không tự gửi lại. Commit quá hạn → 503 "chưa biết đã ghi chưa",
     không gửi lại phía máy chủ. Trước vá cùng tình huống thì treo tới hạn 20 s của quầy, cũng mơ hồ như vậy → không có rủi ro ghi đôi MỚI.
   - P1: không sửa client/src (diff --stat không có client/).
   - Đơn giản: bản vá gọn (~50 dòng code, dưới ngân sách), dùng tuỳ chọn có sẵn, không đổi thư viện. Chỗ rườm duy nhất là mục LỖI 3.
CHƯA SOÁT ĐƯỢC: hành vi trên Turso thật (không có địa chỉ / khoá — đúng luật); Render thật chạy Node mấy (hồ sơ suy ra ≥ 22, chưa kiểm);
   `--day-du` và `node tu_chay/cong.js chay` (mình không chạy); chotPhien (api.js:84 + 188 tự gửi lại khi gặp KHO_MAT_KET_NOI với 'co_ma') có chống trùng
   đúng khi giao dịch đầu bị huỷ HTTP mà Turso vẫn commit muộn hay không — cơ chế có từ KET-NOI-1, không đổi ở đây, nhưng giờ xảy ra thêm khi quá hạn 15 s.
BÀI HỌC:
   - KHOÁ: mọi hàm "dựng lại yêu cầu / trả lời" (bọc fetch, proxy) phải có ca máy giả kiểm TỪNG trường được chuyển tiếp (header xác thực, mã trạng thái,
     thân) + đột biến bỏ từng trường. Máy giả bỏ qua header thì không phát hiện được việc bỏ header.
   - NGUYÊN TẮC (KHUON_LOI K3): máy giả phải đòi đúng những gì máy thật đòi (xác thực, trang lỗi không phải JSON). Máy giả dễ dãi hơn máy thật = bài xanh oan.
   - NGUYÊN TẮC (K4/C15): trước khi viết hàm trả lỗi mới cho route, grep `traLoiKho(` để tìm hàm dùng chung đã có (loiMayChu, loiGhi).
```

### Vòng sửa 1
- LỖI 1: máy giả đòi `authorization: Bearer <khoá thử>` (thiếu → 401 như Turso) + ca T15 (khoá tới máy) + ca T16 (máy trả 502 text/plain lần 1 → SERVER_ERROR
  cause.status 502 → đọc lại ra kết quả). Đột biến VS-bo-header, VS-status-200.
- LỖI 2: kết quả các cổng ghi ở mục "Kiểm" cuối file (sau lần chạy cuối).
- LỖI 3: bỏ `loiDoc` — kho/duong.js và GET ảnh món dùng `loiMayChu` (middleware/auth.js); PUT /thong-tin dùng `loiGhi` (wallets.js).
- LỖI 4: ke_hoach.md sửa trích dẫn → `@libsql/core/lib-cjs/config.js:90`.
- NGHI NGỜ nâng cấp / tạo bảng 15 s → ghi CHƯA KIỂM + Phát hiện. HAN_KHO sửa được: giữ (bài thử cần rút hạn); chỉ database.js đọc nó, chỉ bài thử ghi — ghi
  Phát hiện. Câu song song trong giao dịch: chưa rà hết route — ghi CHƯA KIỂM. A3 / ca nhớ tạm: chuyển thành câu hỏi cho chat ở báo cáo (không dừng — phiếu "không chờ duyệt").

## Kiểm (sau vòng sửa 1, HEAD c6e49df6 — code giống aa3c379b)
- `node cong_cu/thu_KHOCHAM1.js` → KHO-CHAM-1: 35 đạt · 0 hỏng · tổng 35 ca (trên gốc: 4 đạt · 31 hỏng — `bang_chung_do.txt`).
- `npm test` → ĐẾM PASS 178 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có từ trước: packages.js:196, không do việc này).
- `npm test -- --day-du` → ĐẾM PASS 182 · FAIL 0 · CẢNH BÁO 1.
- `python3 viec/KHO-CHAM-1/dot_bien.py` → ĐỐI CHỨNG XANH (kc1 35/0 · kn1 102/0 · dsn 39/0); TỔNG 33 · BẮT 33 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node tu_chay/cong.js chay` → chạy ở bước 11.4 (HEAD cuối, cây sạch); kết quả ghi ở cuối file.

## CHƯA KIỂM
- Turso thật và Render thật (bản Node trên Render) — không có địa chỉ / khoá ở máy này (đúng luật). Máy giả nói giao thức hrana v2 như Turso, đòi khoá như Turso.
- Câu tạo bảng lúc mở máy và bước nâng cấp dữ liệu (`db.execute` trần) nay có trần 15 s mỗi câu (hạn dự phòng). Không có ca cho bước nâng cấp nặng > 15 s;
  với cỡ dữ liệu hiện nay rủi ro thấp — ghi Phát hiện.
- Câu gửi SONG SONG (Promise.all) trong cùng một giao dịch: chưa rà hết route.
- chotPhien (client api.js tự gửi lại khi KHO_MAT_KET_NOI với 'co_ma'): cơ chế có từ KET-NOI-1, không đổi ở đây; giờ xảy ra thêm khi giao dịch quá hạn 15 s.
- A3 (đọc theo khúc + nhớ tạm ảnh) KHÔNG làm: đo cho thấy ngưỡng là CỠ THÂN TRẢ LỜI 64 KiB, không phải ô lớn. Hai ca nhớ tạm ở A4 phụ thuộc A3 →
  CÂU HỎI CHO CHAT xác nhận (không dừng — phiếu "không chờ duyệt").

## Phát hiện thêm (vòng sửa 1)
- `HAN_KHO` xuất ra dạng object sửa được (database.js) — chỉ database.js đọc, chỉ bài thử ghi (rút hạn cho nhanh). Giữ nguyên; nếu muốn khoá thì Object.freeze + bài thử tự dựng hạn.
- Bước nâng cấp / tạo bảng lúc mở máy có trần 15 s mỗi câu (xem CHƯA KIỂM).

## Soát độc lập — vòng 2 (agent /ra-soat, nguyên văn)
Tóm tắt: bản vá đúng hướng và chạy đúng. Mình tự kiểm: bài thử ĐỎ trên gốc, XANH trên HEAD; `npm test` 178 PASS · 0 FAIL; `--day-du` 182 PASS · 0 FAIL. Cả 4 lỗi vòng 1 đã sửa đúng. Còn 3 lỗi NHẸ (không đụng tiền / điểm / ví / bảo mật): hai đột biến hằng số sống sót (K3) và hai chỗ hồ sơ / chú thích còn nhắc hàm `loiDoc` đã bỏ (K1/K4). Sửa được ngay trong một vòng sửa, không cần hỏi chủ quán.

```
KHÔNG ĐẠT  (chỉ lỗi NHẸ — LUAT §6.5: làm vòng sửa trong phiếu, không cần hỏi chủ quán)

KIỂM 4 LỖI VÒNG 1 — đều đã sửa đúng:
 (1) Bài thử giờ khoá chuyện fetchKho chuyển tiếp khoá kho và mã trạng thái. Máy giả đòi Authorization (thiếu thì trả 401), thu_KHOCHAM1.js:80-84.
     Máy giả trả trang 502 dạng chữ, :95-98. Có ca T15 (:352) và T16 (:346-350).
     Mình chạy lại dot_bien.py: VS-bo-header BẮT (thiếu khoá 22 lần), VS-status-200 BẮT ("Bad Gateway" is not JSON).
 (2) trang_thai.md:158-163 đã ghi kết quả. Mình tự chạy lại: npm test PASS 178 · FAIL 0 · CẢNH BÁO 1; --day-du PASS 182 · FAIL 0 · CẢNH BÁO 1. Khớp hồ sơ.
 (3) Đã bỏ `loiDoc`:
     - kho/duong.js:56, 155, 294, 397, 406 dùng loiMayChu;
     - products.js:472 (GET ảnh) dùng loiMayChu; products.js:280 (PUT /thong-tin) dùng loiGhi.
     - Đột biến BV-route-anh-mon, BV-route-thong-tin, BV-loi-doc-helper-doc đều BẮT.
 (4) ke_hoach.md:9 giờ trích `@libsql/core/lib-cjs/config.js:90` — dòng 90 thật là `fetch: config.fetch`. Đúng.

LỖI TÌM ĐƯỢC:
 1. cong_cu/thu_KHOCHAM1.js:250-254 (T4) — K3, nhẹ.
    Ca "câu GHI qua query() treo" chỉ so mã lỗi, câu lỗi và số lần gửi; KHÔNG kiểm thời gian.
    Mình thử đột biến trên bản sao: đổi database.js:1634 `ms: doc ? HAN_KHO.doc : HAN_KHO.ghi` thành `ms: HAN_KHO.doc` → bài xanh trọn (SỐNG).
    Nghĩa là câu ghi đi qua query() bị cắt ở 9 s thay vì 15 s mà bài không biết; lời hứa của phiếu A2 "ghi 15 s" chưa được khoá ở đường query.
    Cách sửa: thêm kẹp [GHI, GHI + 300] như T3 (:247).
 2. cong_cu/thu_KHOCHAM1.js:294 (T9) — K3, nhẹ: ngưỡng chỉ có cận trên (`ms <= GHI + 300`).
    Đột biến database.js:1602 `AbortSignal.timeout(HAN_KHO.ghi)` → `AbortSignal.timeout(HAN_KHO.doc)` → SỐNG.
    Hạn dự phòng (dùng cho tạo bảng lúc mở máy, nâng cấp dữ liệu, rollback) không bị khoá. KHUON_LOI K3 đòi ca ngay trên và ngay dưới; hằng số tất định thì so bằng.
    Cách sửa: thêm `ms >= GHI`.
 3. Chú thích và hồ sơ còn nhắc hàm `loiDoc` đã bỏ ở vòng sửa 1 — K1/K4 (TU-CHAY-6: chú thích cũng là khẳng định; đổi tên thì grep cả chú thích bài thử):
    - cong_cu/thu_KHOCHAM1.js:328 "MỖI chỗ gọi loiDoc của kho/duong.js";
    - viec/KHO-CHAM-1/ke_hoach.md:37-38 "Thêm `traLoiKho(res, e) ||` … một hàm `loiDoc` cho 5 chỗ" (code thật dùng loiMayChu / loiGhi).
    Lệnh kiểm: grep -n "loiDoc" cong_cu/thu_KHOCHAM1.js viec/KHO-CHAM-1/ke_hoach.md

NGHI NGỜ (chưa đủ căn cứ để gọi là lỗi):
 - Giao dịch đi qua HTTP thật không có ca chính thức. T5/T6 (:265-287) chạy trên kho FILE (M.http = false), "treo" bằng cách vá tx.execute / tx.commit thành promise không bao giờ xong.
   Nên chỉ kiểm được coHan (thôi chờ), không kiểm được việc huỷ yêu cầu HTTP thật trong giao dịch.
   Mình tự dựng bài nháp (máy hrana giả có store_sql / batch như Turso, transaction đi qua fetchKho thật). Đo được:
   - câu THỨ HAI treo: yêu cầu bị đóng sau 607 ms, có gửi lệnh close, rollback 0 ms;
   - commit treo: đóng sau 593 ms, rollback xong ngay;
   - câu đầu treo: đóng sau 602 ms, có gửi close.
   Hành vi đúng. Mình lo AsyncLocalStorage lọt ngữ cảnh khi hrana xếp hàng gửi (stream.js:175 queueMicrotask, :265 .finally → #flushQueue), nhưng với giao dịch gọi lần lượt thì KHÔNG xảy ra.
   Nên thêm một ca giao dịch qua HTTP để khoá lại.
 - Hạn tính theo MỖI câu, không theo cả yêu cầu. Một route có nhiều câu chậm (mỗi câu dưới 9 s) vẫn có thể vượt 20 s của quầy.
   Đúng chữ phiếu A2 ("mọi câu kho có HẠN"), nhưng nên ghi một dòng Phát hiện.
 - Có tự gửi lại khi máy chủ trả 503 sau 15 s quá hạn:
   - client/src/utils/api.js:84-90 tự gửi lại khi gặp KHO_MAT_KET_NOI nếu lời gọi đặt thuLai 'co_ma' (taoPhien, chotPhien :474-476).
   - Trước vá, câu ghi treo thì quầy tự hết hạn, không gửi lại. Nay máy chủ trả 503 ở 15 s → quầy TỰ gửi lại.
   - chotPhien có `lapLai: true` (thanh-toan.js:113) và khoá ghi BEGIN IMMEDIATE nên có lẽ an toàn. Mình chưa đọc thân chotPhien để chứng minh câu kiểm "đã chốt" nằm trong cùng giao dịch.
   Hồ sơ đã ghi ở trang_thai.md:170. Đây là đường TIỀN, nên chat cần nhìn.

NGHIỆM THU:    3/3 mục áp dụng lúc này có bằng chứng · mục thiếu: KHÔNG có (A3 không làm có giải trình · A5 làm sau khi gộp · cong.js chạy sau soát theo quy trình)
 - A1 CÓ: trang_thai.md:12-39. Mình đối chiếu từng trích dẫn trong node_modules, đều khớp:
   - client http.js:55; config.js:90;
   - isomorphic-fetch node.cjs:89, 97, 102; hrana stream.js:338;
   - node-fetch (nằm ở @libsql/isomorphic-fetch/node_modules/node-fetch/lib/index.js) :404 'data', :1641 PassThrough.
   Thêm chứng cứ phụ mà hồ sơ chưa dẫn: backup.js:24-26 (commit ced0a142 "tranh treo khi bang co cot nang", đọc từng trang 5 dòng) — khớp với nguyên nhân "thân trả lời > 64 KiB treo".
   Bài thử N0 (:193-194) tái hiện được treo bằng thư viện mặc định.
 - A2 CÓ:
   - code: HAN_KHO database.js:1599; fetchKho :1602-1612; coHan :1616-1622; query :1631-1658; run :1680-1697; giao dịch :1739, 1743, 1766;
   - ca: H1-H2, T1-T16, C1. Hạn 9 s có lý do (2 × 9 + 0,2 = 18,2 < 20).
   - Lỗ K3 ở mục LỖI 1-2.
 - A3 KHÔNG LÀM, có giải trình đo được (trang_thai.md:43-45). Phiếu phieu.md:24 đặt điều kiện "nếu A1 chỉ ra ô lớn là thủ phạm", mà A1 đo ra thủ phạm là cỡ thân trả lời.
   Hai ca nhớ tạm ở A4 (phieu.md:27-28) đi theo A3. Đã chuyển thành câu hỏi cho chat; chat cần xác nhận.
 - A4 CÓ:
   - bài đỏ trên gốc: mình tự chạy bản sao gốc → 4 đạt · 31 hỏng, khớp bang_chung_do.txt; HEAD 35/0;
   - đột biến: mình chạy lại 5 cái, đều BẮT; đối chứng xanh (kc1 35/0 · kn1 102/0 · dsn 39/0);
   - npm test và --day-du xanh (mình tự chạy).
   Còn lỗ K3 ở LỖI 1-2; cong.js chạy ở bước cuối.
 - A5: chat làm sau khi gộp.

CÁC MỤC SOÁT KHÁC:
 - K3: bài kiểm hành vi (treo, 503, thời gian, số lần gửi, đóng kết nối, băm SHA-256), không dò marker. Marker suông không làm bài xanh được: N2/N3/T1/T3 đo hành vi thật qua máy giả.
   Mình chạy thêm 4 đột biến tự viết: commit-không-hạn BẮT; ghi-query-hạn-đọc SỐNG; dự-phòng-hạn-đọc SỐNG; GET ảnh dùng loiGhi thay loiMayChu SỐNG.
   Cái cuối tương đương hành vi (câu 503 lấy từ err.message), không phải lỗi.
 - K4:
   - createClient chỉ còn ở database.js:1613 taoKetNoi (gọi ở :31 và :1723);
   - không có getDb()/batch/executeMultiple ngoài database.js; không có Promise.all trên tx;
   - kho/duong.js hết status(500); products.js còn :33/182/234 (trả err.message → mocLoiKho tự đổi thành 503).
   - Ngoài Phạm vi còn duongThe.js:47 (đọc ảnh nguyên liệu) và :55 (trạng thái món) trả 500 cố định, am-thanh.js:113 đọc ô lớn; đã nằm trong Phát hiện (trang_thai.md:75-78).
 - K5: luồng hợp lệ qua điều kiện mới, đều có ca hoặc mình đã đo:
   - đọc chậm dưới hạn (T2 K5); trên hạn lần 1 (T2);
   - đọc lớn 200 KB / 1.500 dòng (N2, N3); ghi lớn 270 KB (N4); ảnh phiếu 200 KB (T11 K5);
   - Đối soát có `han` riêng (dsn 39/0); lỗi mạng nhanh vẫn đọc lại 2 lần (kn1 102/0);
   - kho file Replit;
   - giao dịch qua HTTP: mình đo tay, xem NGHI NGỜ.
   Không thấy luồng bị chặn oan. Rủi ro còn lại: bước nâng cấp hoặc tạo bảng quá 15 s (hồ sơ đã ghi CHƯA KIỂM trang_thai.md:167).
 - Đường tiền: diff không đụng trường tiền, giá, gói. Không có tính năng tiền mới nên không cần quy tắc đối soát.
 - P1: không sửa client/ (git diff --stat không có client/).
 - Đơn giản: ~50 dòng code, dùng tuỳ chọn có sẵn `fetch` của createClient, không thêm thư viện. AsyncLocalStorage là cần, vì hrana gọi fetch bên trong mà không nhận tín hiệu huỷ. Không thấy chỗ rườm.

CHƯA SOÁT ĐƯỢC:
 - Turso thật và Render thật (bản Node; trả lời nén gzip qua fetch Node — theo lý thuyết Response dựng lại từ thân đã giải nén là đúng, chưa đo).
 - Thân chotPhien / taoPhien: câu kiểm "đã chốt" có nằm trong cùng giao dịch ghi không (để chắc gửi lại sau 503-quá-hạn không ghi đôi).
 - Chưa chạy toàn bộ 33 đột biến của dot_bien.py (mình chạy lại 5 cái + 4 cái tự viết).
 - node tu_chay/cong.js chay (bước cuối, theo quy trình).

BÀI HỌC:
 - KHOÁ: ca kiểm "hết hạn" phải kẹp HAI đầu [hạn, hạn + dung sai] cho MỖI đường có hạn (query-ghi, dự phòng), không chỉ cận trên.
   Đột biến chuẩn: thay hằng hạn bằng hằng hạn khác (doc ↔ ghi).
 - NGUYÊN TẮC (K3): giả lập "treo" bằng cách vá hàm của thư viện (tx.execute = promise không bao giờ xong) chỉ kiểm được tầng THÔI CHỜ, không kiểm được tầng HUỶ.
   Bản vá có huỷ thật thì mỗi đường (câu lẻ, giao dịch, commit) cần ít nhất một ca đi qua tầng mạng thật.
 - NGUYÊN TẮC (K4): sau vòng sửa bỏ hoặc đổi tên một hàm → grep tên cũ trong bài thử, chú thích và ke_hoach.md (loiDoc còn sót 2 chỗ).
 - Phát hiện: backup.js:26 BACKUP_PAGE_SIZE = 5 là đường vòng cũ cho chính lỗi treo này (ced0a142). Sau KHO-CHAM-1 có thể nâng cỡ trang (việc riêng, ngoài Phạm vi).
```

### Vòng sửa 2
- LỖI 1: T4 thêm kẹp thời gian [GHI, GHI + 300] → đột biến VS-ghi-query-han-doc (`ms: HAN_KHO.doc`).
- LỖI 2: T9 thêm cận dưới `ms >= GHI` → đột biến VS-han-du-phong-doc (`AbortSignal.timeout(HAN_KHO.doc)`).
- LỖI 3: bỏ chữ `loiDoc` ở chú thích bài thử và ke_hoach.md (ghi đúng loiMayChu / loiGhi).
- NGHI NGỜ giao dịch qua HTTP thật: người soát đã đo tay, hành vi đúng; không thêm ca (bài thử đã vượt ngân sách 250 dòng) — ghi CHƯA KIỂM. Hạn theo MỖI câu: ghi Phát hiện.
  Tự gửi lại sau 503-quá-hạn (chotPhien, đường tiền, cơ chế KET-NOI-1): ghi câu hỏi cho chat trong báo cáo. backup.js BACKUP_PAGE_SIZE = 5: ghi Phát hiện.

## Kiểm (sau vòng sửa 2, code HEAD cf15dac9)
- `node cong_cu/thu_KHOCHAM1.js` → 35 đạt · 0 hỏng · tổng 35 ca (trên gốc: 4 đạt · 31 hỏng — `bang_chung_do.txt` chạy lại sau khi đổi T4 / T9).
- `python3 viec/KHO-CHAM-1/dot_bien.py` → ĐỐI CHỨNG XANH (kc1 35/0 · kn1 102/0 · dsn 39/0); TỔNG 35 · BẮT 35 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `npm test` → ĐẾM PASS 178 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có từ trước: packages.js:196).
- `npm test -- --day-du` → ĐẾM PASS 182 · FAIL 0 · CẢNH BÁO 1.

## Phát hiện thêm (vòng sửa 2)
- Hạn tính theo MỖI câu, không theo cả yêu cầu: route có nhiều câu chậm (mỗi câu dưới 9 s) vẫn có thể vượt 20 s của quầy (đúng chữ phiếu A2 "mọi câu kho có hạn").
- `server/routes/backup.js` BACKUP_PAGE_SIZE = 5 (commit ced0a142 "tranh treo khi bang co cot nang") là đường vòng cũ cho CHÍNH lỗi treo này — sau KHO-CHAM-1 nâng cỡ trang được (việc riêng).
- Tự gửi lại sau 503-quá-hạn (client api.js 'co_ma' → chotPhien): mình đã đọc `server/utils/giuCho.js:163-166` (lapLai: phiên da_thu → trả đơn đã ghi) và
  `:181-184` (cổng thật `UPDATE … WHERE trang_thai = 'cho' …` + `changes !== 1` trong CÙNG giao dịch tạo đơn) → lần gửi lại không tạo đơn thứ hai. Không có ca thử
  Turso commit muộn sau khi huỷ HTTP (không dựng được trên kho file) → để trong CHƯA KIỂM.
- Giao dịch đi qua HTTP thật: người soát vòng 2 đã đo tay (câu thứ hai / câu đầu / commit treo → đóng ~600 ms, có lệnh close, rollback xong); bài thử T5 / T6 chạy trên
  kho file (chỉ khoá tầng THÔI CHỜ), T12 khoá lệnh close qua HTTP. Không thêm ca vì bài thử đã quá ngân sách (xem CHƯA KIỂM).

## Tin của chat bàn 47 (log Render 24 giờ) — đối chiếu
Log Render khớp ĐÚNG nguyên nhân A1 đã đo (thân trả lời > 65.536 B qua shim isomorphic-fetch của @libsql/client 0.4 treo vô hạn):
- store_logo ≤ 60 KB → base64 ~80 KB → thân > 64 KiB → treo (44 lần GET /settings/store_logo; trạm in treo ở duLieuVe).
- ảnh món 52–57 KB (base64 ~75 KB) treo; 13–15 KB (base64 ~20 KB) chạy — đúng hai phía ngưỡng 64 KiB.
- "kho 1 câu / 3–405 ms · đang chờ 1 câu": câu đã gửi, thư viện nhận đủ dữ liệu nhưng không đọc xong thân (node.cjs:89 toWeb dừng ở 64 KiB).
Thêm ca (commit 0b11cf64):
- N5 (câu a — đo ngưỡng bằng ca thử): thư viện MẶC ĐỊNH, 1 ô 60.000 B → ra; 50 dòng × 1.400 B (không ô nào lớn, thân > 64 KiB) → TREO.
  → ngưỡng là CỠ THÂN TRẢ LỜI, không phải cỡ một ô. Đọc theo khúc từng ô KHÔNG phủ được câu hàng loạt (sao lưu SELECT *, báo cáo nhiều dòng) — cũng treo.
- N6 (câu b): ĐÚNG câu settings của trạm in (hangDoiIn.js:117) với logo 80 KB base64 · BLOB 500 KB (nd_anh) · chữ 1 MB (nd_ban) qua client kho → đủ byte.
  Trên code GỐC: "logo TREO · blob TREO · 1 MB TREO" (bang_chung_do.txt); trên bản vá: xanh.
Bản vá của việc này sửa ở MỘT chỗ (database.js `taoKetNoi` → fetch của Node) nên phủ MỌI câu, mọi tệp: logo, trạm in, ảnh món, ảnh phiếu, âm thanh,
nd_anh / nd_ban, sao lưu đêm — không phải sửa từng tệp. Render gói FREE: không liên quan lỗi treo (đã tái hiện cục bộ, không cần Render).

## Câu hỏi
(Không dừng phần trong Phạm vi — bản vá gốc đã xong; các câu dưới là việc THÊM, chờ chat / chủ quán.)
1. Đọc theo khúc ≤ 32 KB cho mọi ô lớn + bỏ cột lớn khỏi câu hàng loạt (bàn 47 câu b) — ĐỀ XUẤT CỦA MÌNH: KHÔNG làm trong việc này.
   Lý do (đo được, N5 / N6): lỗi nằm ở đường truyền, không ở ô; fetch của Node đọc trả lời 400 KB trong 58 ms, 1 MB trong bài thử; đọc theo khúc chỉ là
   đường vòng cho thư viện cũ, phải sửa ~8 tệp, vẫn sót câu hàng loạt nhiều dòng nhỏ. Nếu chủ quán vẫn muốn thêm lớp phòng (đọc khúc) thì mở Phạm vi:
   `server/utils/hangDoiIn.js` (duLieuVe dòng 117), `server/routes/settings.js` (GET store_logo), `server/routes/backup.js` (SELECT * từng bảng),
   `server/routes/am-thanh.js`, `server/nd/duLieu.js` + `server/nd/duong.js` (nd_anh, nd_ban); ảnh nhu cầu (NHU-CAU-1): grep `nhu_cau` trong server/
   không thấy bảng / route ảnh riêng ở nhánh này (chỉ products.js:249, kh/index.js:60 — chữ) → chưa có tệp để nêu; trong Phạm vi sẵn:
   `server/database.js`, `server/routes/products.js`, `server/kho/anhPhieu.js`. Khi đó cần thêm ngân sách (vượt 150 dòng code).
2. Trạm in (bàn 47 câu c) — `server/utils/hangDoiIn.js` NGOÀI Phạm vi. Mình đã đọc: dòng 143 chuyển lệnh sang 'dang_in' RỒI dòng 144 mới đọc `duLieuVe`.
   Sau bản vá, logo không còn treo, nhưng nếu kho mất kết nối đúng lúc đó (quá hạn đọc 9 s × 2 → 503) lệnh vẫn kẹt 'dang_in' tới 120 s rồi 'loi MAT_KET_NOI'.
   ĐỀ XUẤT: đọc `duLieuVe` TRƯỚC câu ghi 'dang_in' (chưa in gì nên không trái luật thiết kế 5 "máy báo lỗi thì KHÔNG tự in lại"). Cần chat mở Phạm vi
   `server/utils/hangDoiIn.js` (+ bài thử) — việc nhỏ, không đụng tiền.
3. Nhanh nhất cho quầy đang không in được: GỘP nhánh này (sửa gốc ở database.js) — log [CHAM] sau gộp có thêm "trả lời lớn nhất <n> B" để chat đối chiếu.

## Kiểm (sau ca N5 / N6, HEAD 96f62103)
- `node cong_cu/thu_KHOCHAM1.js` → 37 đạt · 0 hỏng · tổng 37 ca; trên gốc 5 đạt · 32 hỏng (`bang_chung_do.txt`, chạy lại sau 96f62103).
- Đột biến: ĐỐI CHỨNG XANH (kc1 37/0 · kn1 102/0 · dsn 39/0); 35/35 BẮT (xem bảng).
- `npm test` → ĐẾM PASS 178 · FAIL 0 · CẢNH BÁO 1. `npm test -- --day-du` → ĐẾM PASS 182 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có từ trước: packages.js:196).
