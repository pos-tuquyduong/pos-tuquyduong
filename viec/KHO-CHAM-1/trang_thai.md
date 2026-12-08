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

## Chỗ vá → đột biến (`python3 viec/KHO-CHAM-1/dot_bien.py`, ĐỐI CHỨNG xanh: kc1 37/0 · kn1 102/0 · dsn 39/0)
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
- store_logo ≤ 60 KB (settings.js:64 LOGO_TOI_DA_BYTE = 60 * 1024) → base64 ~80 KB → thân > 64 KiB → treo (44 lần GET /settings/store_logo; trạm in treo ở duLieuVe).
- ảnh món 52–57 KB (base64 ~75 KB) treo; 13–15 KB (base64 ~20 KB) chạy — đúng hai phía ngưỡng 64 KiB.
- Đọc dòng [CHAM]: "kho n câu / m ms" chỉ đếm câu ĐÃ XONG (database.js:1546-1549 doCau cộng `cau` / `khoMs` trong finally); "đang chờ k câu" là câu CHƯA
  xong. Vậy "kho 1 câu / 3–405 ms · đang chờ 1 câu" = một câu KHÁC đã xong (vd câu tra người dùng của authenticate) + MỘT câu treo (câu đọc logo).
  Câu treo: luồng trả lời dừng ở 64 KiB (node.cjs:97 gọi toWeb, định nghĩa ở :89), phần sau thư viện KHÔNG nhận. Trạm in "kho 12 câu · đang chờ 1 câu"
  = 12 câu xong + câu settings của duLieuVe treo.
Thêm ca (commit 0b11cf64):
- N5 (câu a) — ĐỐI CHỨNG giả lập (chỉ đo thư viện mặc định, xanh cả gốc lẫn HEAD, không canh mã POS): 1 ô 60.000 B (thân ~60 KB) → ra;
  50 dòng × 1.400 B (không ô nào lớn, thân ~72 KB) → TREO. N5 chỉ KẸP ngưỡng trong 60–72 KB; ngưỡng đúng 65.536 B đo bằng script nháp (mục "Nguyên nhân").
  → ngưỡng là CỠ THÂN TRẢ LỜI, không phải cỡ một ô. Đọc theo khúc từng ô KHÔNG phủ được câu hàng loạt (sao lưu SELECT *, báo cáo nhiều dòng) — cũng treo.
- N6 (câu b): ĐÚNG câu settings của trạm in (hangDoiIn.js:117) với logo 80 KB base64 · BLOB 500 KB (nd_anh — nd/tinh.js:10 anh_toi_da_byte 512000) · chữ 1 MB (nd_ban) qua client kho → đủ byte.
  Trên code GỐC: "logo TREO · blob TREO · 1 MB TREO" (bang_chung_do.txt); trên bản vá: xanh.
Bản vá của việc này sửa ở MỘT chỗ (database.js `taoKetNoi` → fetch của Node) nên phủ MỌI câu, mọi tệp: logo, trạm in, ảnh món, ảnh phiếu, âm thanh,
nd_anh / nd_ban, sao lưu đêm — không phải sửa từng tệp. Render gói FREE: KHÔNG phải nguyên nhân của treo > 64 KiB (tái hiện cục bộ, không cần Render);
chưa loại trừ được việc gói free ngủ khi rảnh góp vào các lời gọi CHẬM khác (lau_nhat_ms 8013 ở mục Nguyên nhân chưa biết câu nào).

## Đề xuất cho chat (không chặn — việc THÊM ngoài Phạm vi; chat duyệt thì mở Phạm vi / mở phiếu mới)
(Soát vòng 3: "## Câu hỏi" chỉ dành cho câu CHẶN — bản vá gốc đã xong, nên mục này không phải câu hỏi chặn.)
1. Đọc theo khúc ≤ 32 KB cho mọi ô lớn + bỏ cột lớn khỏi câu hàng loạt (bàn 47 câu b) — ĐỀ XUẤT CỦA MÌNH: KHÔNG làm trong việc này.
   Lý do (đo được, N5 / N6): lỗi nằm ở đường truyền, không ở ô; fetch của Node đọc trả lời 400 KB trong 58 ms, 1 MB trong bài thử; đọc theo khúc chỉ là
   đường vòng cho thư viện cũ, phải sửa 9 tệp (liệt kê dưới), vẫn sót câu hàng loạt nhiều dòng nhỏ. Nếu chủ quán vẫn muốn thêm lớp phòng (đọc khúc) thì mở Phạm vi:
   `server/utils/hangDoiIn.js` (duLieuVe dòng 117), `server/routes/settings.js` (GET store_logo), `server/routes/backup.js` (SELECT * từng bảng),
   `server/routes/am-thanh.js`, `server/nd/duLieu.js` + `server/nd/duong.js` (nd_anh, nd_ban); ảnh nhu cầu (NHU-CAU-1): grep `nhu_cau` trong server/
   không thấy bảng / route ảnh riêng ở nhánh này (grep ra: products.js:249, kh/index.js:60, utils/thongTinMon.js:4,9,10,45,49, nang_cap/005_thong_tin_mon.js:2,8 — đều là chữ / mảng nhãn) → chưa có tệp để nêu; trong Phạm vi sẵn:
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

## Soát độc lập — vòng 3 (agent /ra-soat, nguyên văn)
Tóm tắt: phần code của nhánh KHO-CHAM-1 đúng, mình không tìm ra lỗi code nào ở vòng 3. Bài thử chạy lại trên HEAD được 37 đạt · 0 hỏng. Bốn đột biến chạy lại (VS-ghi-query-han-doc, VS-han-du-phong-doc, VS-bo-header, BV-fetch-kho) đều BẮT, đối chứng xanh. `npm test` cho PASS 178 · FAIL 0 · CẢNH BÁO 1. Còn 7 lỗi NHẸ, tất cả nằm trong hồ sơ (trang_thai.md, ke_hoach.md). Có câu diễn giải log sai hoặc nói quá, đáng chú ý nhất là câu đọc dòng [CHAM] của bàn 47 và câu "N5 đo ngưỡng". Không lỗi nào đụng tiền, điểm, ví hay bảo mật. Theo LUAT §6.5, phiên chính làm vòng sửa 4 ngay trong phiếu, không cần hỏi chủ quán.

```
KHÔNG ĐẠT  (chỉ lỗi NHẸ, toàn ở hồ sơ — LUAT §6.5: vòng sửa 4 trong phiếu)

LỖI TÌM ĐƯỢC:
 1. viec/KHO-CHAM-1/trang_thai.md:311 — Câu đọc log "kho 1 câu / 3–405 ms · đang chờ 1 câu" được hiểu là "câu đã gửi, thư viện nhận đủ dữ liệu nhưng
    không đọc xong thân". Hiểu như vậy là sai hai chỗ:
    (a) doCau ở database.js:1546-1549 chỉ cộng `cau` / `khoMs` khi câu ĐÃ XONG, còn `cho` là câu chưa xong. Vậy "1 câu / 3–405 ms" là một câu KHÁC
        đã chạy xong (vd câu tra người dùng của authenticate). Câu treo chính là "đang chờ 1 câu".
    (b) "Nhận đủ dữ liệu" trái với cơ chế mà chính hồ sơ ghi (trang_thai.md:21-24): luồng dừng ở 64 KiB, phần còn lại thư viện KHÔNG nhận.
    Chat có thể hiểu nhầm 3–405 ms là thời gian của câu treo. Thêm: "node.cjs:89" là dòng định nghĩa; dòng gọi toWeb là :97.
    — K1 — NHẸ
 2. trang_thai.md:313 (và thông điệp commit 0b11cf64 "đo ngưỡng 64 KiB") — N5 (cong_cu/thu_KHOCHAM1.js:215-219) KHÔNG đo được ngưỡng 65.536. Nó chỉ kẹp ngưỡng
    giữa thân 60.247 B (1 ô 60.000) và 71.668 B (50 × 1.400). Mình tính hai số này bằng đúng dạng JSON của máy giả (:112). Khoảng hở là 11 KB, không phải
    "ngay trên / ngay dưới" như K3 đòi. N5 chỉ chạy trên thư viện MẶC ĐỊNH (taoGoc), nên XANH cả trên gốc lẫn HEAD: bang_chung_do.txt ghi gốc "5 đạt",
    trong đó có N5. Không đột biến nào của mã POS làm nó đỏ được. Nó là ca đối chứng độ trung thực của giả lập (như N0), không phải phép canh.
    Sửa chữ: "kẹp ngưỡng trong 60–72 KB; ngưỡng đúng 65.536 đo bằng script nháp (trang_thai.md:32)"; ghi N5 là đối chứng. — K3 (tên ca nói nhiều hơn
    điều máy kiểm) — NHẸ
 3. trang_thai.md:327 — "grep nhu_cau trong server/ … (chỉ products.js:249, kh/index.js:60)" liệt kê thiếu. Grep thật còn ra server/nang_cap/005_thong_tin_mon.js:2,8
    và server/utils/thongTinMon.js:4,9,10,45,49. Kết luận "không có bảng / route ảnh riêng" vẫn đúng, nhưng chữ "chỉ" sai. — K1 — NHẸ
 4. trang_thai.md:320 — Mục "## Câu hỏi" đang chứa đề xuất KHÔNG chặn. Theo tu_chay/skill_lam_viec.md:16-17, "## Câu hỏi" nghĩa là ghi rồi DỪNG. Theo
    tu_chay/THIET_KE.md:370 (B8.6), cổng đòi mục này trống hoặc mọi câu đã được trả lời. Hiện cong.js chưa cài phép này (grep -i "câu hỏi" tu_chay/cong.js
    rỗng), nhưng chat dễ đọc thành "máy đang dừng chờ". Đổi tên mục thành "## Đề xuất cho chat (không chặn)" hoặc gộp vào Phát hiện. — K6/K1 — NHẸ
 5. trang_thai.md:48 — Tiêu đề bảng vẫn ghi "ĐỐI CHỨNG xanh: kc1 35/0", trong khi bản hiện tại là 37/0 (trang_thai.md:337; mình chạy lại cũng ra 37/0).
    Số cũ chưa cập nhật sau vòng sửa (KHUON_LOI bổ sung 11.11). — K1 — NHẸ
 6. trang_thai.md:318 — "Render gói FREE: không liên quan lỗi treo" nói quá. Tái hiện cục bộ chỉ chứng minh lỗi treo > 64 KiB có mà không cần Render. Nó
    không chứng minh việc gói free ngủ khi rảnh (CLAUDE.md §8) không góp vào các lời gọi chậm. Chính trang_thai.md:39 ghi "lau_nhat_ms 8013" là CHƯA biết
    câu nào. Sửa thành "không phải nguyên nhân của treo > 64 KiB". — K1 — NHẸ
 7. viec/KHO-CHAM-1/ke_hoach.md:4 — "1.200 dòng nhỏ ~60 KB tổng JSON > 64 KiB" tự mâu thuẫn (60 KB < 64 KiB). trang_thai.md:34 ghi đúng: ~72 KB JSON.
    Thêm (rất nhẹ): trang_thai.md:309 "store_logo ≤ 60 KB" và :315 "BLOB 500 KB (nd_anh)" đúng nhưng không dẫn nguồn. Nguồn là
    server/routes/settings.js:64 (LOGO_TOI_DA_BYTE = 60 * 1024) và server/nd/tinh.js:10 (anh_toi_da_byte: 512000). Câu hỏi 1 ghi "~8 tệp" nhưng liệt kê 9. — K1 — NHẸ

KIỂM CÁC SỬA SAU VÒNG 2:
 (a) T4 thu_KHOCHAM1.js:276-278 và T9 :318 đã kẹp [GHI, GHI + 300]. Chạy lại VS-ghi-query-han-doc → BẮT ở T4; VS-han-du-phong-doc → BẮT ở T9. Đúng.
 (b) grep "loiDoc": chỉ còn trong phần chép lịch sử (ke_hoach.md:39, trang_thai.md:71/74/102…). Code và bài thử đã sạch. Đúng.
 (c) N6 (:222-232) dùng câu GIỐNG HỆT hangDoiIn.js:117. Mình so từng ký tự: LIKE 'store\_%' khớp store_logo. Logo 60 KiB → base64 81.920 ký tự, so bằng SHA-256.
     BLOB 512.000 B và chữ 1.048.576 ký tự chỉ so độ dài. Bài đi qua client kho thật (M.http = true từ :196). Trên gốc N6 đỏ với "TREO" (bang_chung_do.txt).
     Câu dọn :232 đã bọc coHanNgoai; chạy riêng VS-bo-header → BẮT ở T15 ("có khoá 3 · thiếu 27"). Đúng.
     N5: xem LỖI 2.
 (d) Đối chiếu từng khẳng định của mục bàn 47 và Câu hỏi:
     - hangDoiIn.js:143 ghi 'dang_in', rồi :144 mới gọi duLieuVe: ĐÚNG.
     - "kẹt 120 s rồi 'loi MAT_KET_NOI'": ĐÚNG. Căn cứ: DANG_IN_TOI_DA_GIAY = 120 (hangDoiIn.js:17) và donHang (:102-103).
     - Đề xuất đọc duLieuVe trước câu ghi 'dang_in' không trái luật thiết kế 5, vì chưa in gì.
     - "Phủ mọi tệp" (trang_thai.md:317): ĐÚNG. am-thanh.js:12, nd/duLieu.js:8, backup.js:12, settings.js:16, hangDoiIn.js:8 đều đọc kho qua database.js.
       Trong server/ chỉ database.js gọi createClient (database.js:16, :1609).
     - Sai: LỖI 1, 3, 6.

NGHI NGỜ:
 - Bản vá chỉ có tác dụng khi TURSO_DATABASE_URL có dạng libsql: / https:. Căn cứ: @libsql/client lib-cjs/node.js:27 gọi expandConfig(config, true), nên
   libsql: thành https (@libsql/core/lib-cjs/config.js nhánh libsql). Nếu biến trên Render là wss:// hay ws://, thư viện đi ws.js và bỏ qua `fetch`: bản vá
   không có tác dụng, mà bài thử vẫn xanh vì máy giả dùng http://. Lỗi FetchError node-fetch đã thấy trên production (KET-NOI-1) gợi ý là HTTP, nhưng
   hồ sơ chưa ghi giả định này. Nên thêm vào CHƯA KIỂM và nhờ chat xem tiền tố URL trên Render (chỉ tiền tố, không chép địa chỉ).
 - N6 chạy với hạn đọc rút còn 300 ms (:58) mà phải nhận 1 MB qua máy giả gửi khúc 16 KB, nghỉ 1 ms mỗi khúc. Khi máy bận có thể đỏ oan (K2, không phải
   K3). Hôm nay chạy 2 lần (HEAD + đối chứng) đều xanh.
 - Một route đọc chính đáng mà một câu mất 9–18 s: trước vá vẫn thành công, nay sau 18,2 s trả 503. Đây là đúng chữ phiếu A2. Rủi ro đã nằm trong
   Phát hiện / CHƯA KIỂM. Không có ca thử cho bước nâng cấp hay tạo bảng quá 15 s (đã ghi).

NGHIỆM THU:    3/3 mục áp dụng lúc này có bằng chứng · mục thiếu: không (A3 không làm, có giải trình, chờ chat · A5 sau gộp · cong.js chạy ở bước cuối)
 - A1 CÓ: trang_thai.md:12-39 (file:dòng node_modules, đã đối chiếu ở vòng 1-2); N0, N3, N5 tái hiện được trên giả lập.
 - A2 CÓ: HAN_KHO database.js:1595; fetchKho :1598-1608; coHan :1613-1618; query :1631-1658; run :1680-1697; giao dịch / commit :1739, 1743, 1766.
   Các ca H1-H2, T1-T16; T4 và T9 nay kẹp hai đầu.
 - A3 KHÔNG LÀM, có giải trình đo được: N3 và N5 cho thấy ngưỡng nằm ở cỡ thân trả lời. Đề xuất ghi ở trang_thai.md:322-328 (xem LỖI 4 về tên mục).
 - A4 CÓ: bài đỏ trên gốc (bang_chung_do.txt: 5 đạt · 32 hỏng), HEAD 37/0 (mình chạy lại). Bảng đột biến 35 tên; mình chạy lại 4 tên → 4 BẮT, đối chứng xanh
   (kc1 37/0 · kn1 102/0 · dsn 39/0). `npm test` PASS 178 · FAIL 0 · CẢNH BÁO 1 (mình chạy lại). Hai ca nhớ tạm đi theo A3. cong.js chạy ở bước cuối.
 - A5: chat làm sau khi gộp.

CÁC MỤC SOÁT KHÁC:
 - K3: các ca đều kiểm hành vi: treo, mã 503 + đúng câu lời, thời gian kẹp hai đầu, số lần gửi, đóng kết nối, băm SHA-256. Không ca nào chỉ dò marker; N1 là
   marker nhưng N2-N4 đo qua chính hàm fetch đó. Marker suông không làm bài xanh được. Ngoại lệ là N5: đối chứng, không phải phép (LỖI 2).
 - K4:
   - Trong các file thuộc Phạm vi, grep "status(500)" ra products.js:33, 182, 234 (trả err.message → mocLoiKho database.js:1560-1566 tự đổi thành 503)
     và index.js:219 (bộ bắt lỗi chung, có traLoiKho ở :216). Cả 4 chỗ đã xử lý.
   - kho/duong.js và anhPhieu.js: hết 500 cố định. createClient: chỉ một chỗ.
 - K5 (luồng hợp lệ đi qua điều kiện mới):
   - đọc chậm dưới hạn (T2 K5); đọc lớn 200 KB / 1.500 dòng / 1 MB / BLOB 500 KB (N2, N3, N6); ghi lớn (N4); ảnh phiếu 200 KB (T11 K5);
   - Đối soát dùng `han` riêng (dsn 39/0); lỗi mạng nhanh vẫn đọc lại 2 lần (kn1 102/0); kho file Replit;
   - gzip qua Response dựng lại: mình đo, `new Response(buf, {headers: {'content-encoding': 'gzip'}}).json()` vẫn đọc đúng thân thô, nên an toàn.
   Không thấy luồng nào bị chặn oan, trừ phần NGHI NGỜ về câu đọc chậm 9–18 s.
 - Đường tiền: diff không đụng trường tiền, giá, gói nào.
   - Server không tin client ở chỗ nào mới.
   - Commit quá hạn → 503 lời ghi, máy chủ không gửi lại.
   - Quầy tự gửi lại chotPhien ('co_ma'): đã có cổng giuCho.js:163-166 và :181-184 (vòng 2 đã đọc).
 - P1: không có thay đổi nào trong client/ (git diff --stat).
 - Đơn giản: code ~50 dòng, dùng tuỳ chọn `fetch` có sẵn. Không có phần code rườm.
   - Bài thử 397 dòng, vượt ngân sách ~250 (hồ sơ đã nhận).
   - N5 không canh mã POS: nếu giữ thì ghi rõ là đối chứng; hoặc gộp phần "nhiều dòng nhỏ treo" vào N0 cho gọn.
   - Mục "Tin của chat bàn 47" lặp lại bảng A1 (trang_thai.md:28-36); có thể rút còn 3 dòng trỏ về bảng.

CHƯA SOÁT ĐƯỢC:
 - Tự chạy bài trên bản GỐC: người gác / quyền chặn việc dựng bản sao gốc trong thư mục nháp. Phần đỏ của N6 trên gốc mình chỉ suy luận từ code: gốc không có
   `fetch` riêng và query không có hạn → httpKho đi node-fetch mặc định → treo. Kết quả này khớp bang_chung_do.txt.
 - 31 đột biến còn lại (mình chạy lại 4); `--day-du`; `node tu_chay/cong.js chay` (bước cuối theo quy trình).
 - Turso thật, Render thật: bản Node và tiền tố URL (xem NGHI NGỜ 1).

BÀI HỌC:
 - KHOÁ: dòng [CHAM] — "kho n câu / m ms" chỉ tính câu ĐÃ XONG, "đang chờ k" là câu treo (database.js:1546-1549). Chú thích ngay cạnh dòng console.warn
   (:1580) để người đọc log không ghép thời gian câu xong vào câu treo.
 - NGUYÊN TẮC (K3): ca gọi là "đo ngưỡng" phải ghi cỡ thật của hai phía (vd 60.247 / 71.668 B). Ca chỉ đo thư viện, xanh cả trên gốc lẫn HEAD, thì ghi là
   ĐỐI CHỨNG, không tính là phép canh.
 - NGUYÊN TẮC (K1): danh sách kết quả grep trong hồ sơ phải là đầu ra nguyên văn, không tóm thành "chỉ X, Y".
 - NGUYÊN TẮC: "## Câu hỏi" chỉ dành cho câu CHẶN (skill_lam_viec.md:17, THIET_KE.md:370). Đề xuất không chặn ghi vào mục riêng.
 - Bỏ: không có.
```

### Vòng sửa 4 (LUAT §6.5 — lần soát cuối chỉ còn lỗi NHẸ ở hồ sơ; chat soát thay)
- LỖI 1: viết lại câu đọc [CHAM] (câu xong vs câu đang chờ, database.js:1546-1549; node.cjs:97 gọi toWeb).
- LỖI 2: N5 ghi là ĐỐI CHỨNG kẹp ngưỡng 60–72 KB (tên ca + chú thích bài thử + hồ sơ); ngưỡng đúng 65.536 B từ script nháp. Không đổi điều ca kiểm.
- LỖI 3: liệt kê đủ kết quả grep `nhu_cau`. LỖI 4: đổi "## Câu hỏi" → "## Đề xuất cho chat (không chặn …)". LỖI 5: tiêu đề bảng 37/0.
- LỖI 6: câu Render FREE sửa thành "không phải nguyên nhân của treo > 64 KiB". LỖI 7: ke_hoach.md ~72 KB; dẫn nguồn settings.js:64, nd/tinh.js:10; "9 tệp".
- NGHI NGỜ tiền tố URL: thêm vào CHƯA KIỂM của báo cáo (nhờ chat xem tiền tố TURSO_DATABASE_URL trên Render — chỉ tiền tố). Không sửa code.
SOÁT LẦN CUỐI: chat soát thay

## Kiểm (sau vòng sửa 4, HEAD 1d1baaf5)
- Bằng chứng đỏ chạy lại sau khi đổi tên ca N5: gốc 5 đạt · 32 hỏng; HEAD 37 / 0 (bang_chung_do.txt).
- `npm test -- --day-du` lần 1: PASS 181 · FAIL 1 — thu_gia_lap A2 "data/ không đổi": data/pos_thu.db đổi giờ sửa lúc 14:02:41 khi bài đang chạy (76 s).
  Truy nguyên (K2): bộ kiểm chạy bài TUẦN TỰ (spawnSync, chayBaiThat); thu_KHOCHAM1.js không đụng data/ (grep "pos_thu|data/" → 0); .git/hooks không có hook.
  Cùng lúc phiên chính đang chạy lệnh khác + git push theo Stop hook — nguồn ghi CHƯA xác định.
  Chạy lại khi không làm gì khác: PASS 182 · FAIL 0 · CẢNH BÁO 1 (có từ trước: packages.js:196). Phát hiện: chạy --day-du thì không chạy lệnh khác cùng lúc.

## Bài học (bước 11)
Sự cố của việc: soát vòng 1 bắt máy giả dễ dãi (không đòi khoá, không trả trang lỗi) + `loiDoc` viết lại hàm có sẵn; vòng 2 bắt hạn chỉ kẹp một đầu (T4, T9)
+ chữ `loiDoc` còn sót; vòng 3 bắt hồ sơ đọc sai dòng [CHAM], gọi N5 là "đo ngưỡng", grep tóm tắt; đột biến VS-bo-header làm bài SẬP ở câu dọn N6 (LẠC);
người gác chặn 23 lệnh (B-PHANTICH 9, B-CD-VITRI 6, B-CHUONGTRINH 4, B-BIMAT-CHU 4); kho nông làm 3 bài lịch sử git đỏ oan; bài thử vượt ngân sách (398 / 250 dòng).
- KHOÁ (đã làm, trong Phạm vi):
  1. Máy giả đòi `Authorization` như Turso + trang 502 chữ thường (T15, T16) + đột biến bỏ TỪNG trường fetchKho chuyển tiếp (VS-bo-header, VS-status-200).
     Lý do: máy giả bỏ qua header thì bỏ header vẫn xanh — production sẽ 401 toàn bộ.
  2. Mỗi đường có hạn kẹp HAI đầu [hạn, hạn + dung sai] (T3, T4, T9) + đột biến đổi hằng hạn doc ↔ ghi (VS-ghi-query-han-doc, VS-han-du-phong-doc).
  3. Câu dọn của ca bọc coHanNgoai (N6) — đột biến làm bài SẬP ≠ BẮT; nay VS-bo-header đỏ đúng ở T15.
- NGUYÊN TẮC (đề xuất cho KHUON_LOI.md — ngoài Phạm vi, chat duyệt; gộp vào khuôn sẵn, không mở K mới):
  1. K3 — Đã gây: máy hrana giả bỏ qua header / luôn trả 200 → đột biến bỏ khoá kho SỐNG (KHO-CHAM-1 vòng 1). Dấu hiệu: máy giả / bản giả dễ dãi hơn máy
     thật. Chặn: máy giả đòi đúng điều máy thật đòi (xác thực, trang lỗi không phải JSON); hàm bọc fetch / proxy có ca + đột biến cho TỪNG trường chuyển tiếp.
  2. K3 — Đã gây: "treo" giả bằng vá tx.execute thành promise không xong chỉ thử tầng THÔI CHỜ, không thử tầng HUỶ (vòng 2). Chặn: bản vá có huỷ thật thì mỗi
     đường (câu lẻ, giao dịch, commit) có ít nhất một ca đi qua tầng mạng giả.
  3. K3/K1 — Đã gây: ca chỉ đo thư viện (xanh cả gốc lẫn HEAD) được gọi là "đo ngưỡng" (N5, vòng 3). Chặn: ca như vậy ghi là ĐỐI CHỨNG + cỡ thật hai phía;
     danh sách kết quả grep trong hồ sơ chép nguyên văn, không tóm "chỉ X, Y".
  4. K4 — Đã gây: bỏ `loiDoc` ở vòng sửa 1 mà chú thích bài thử + ke_hoach.md còn tên cũ (vòng 2); `loiDoc` tự viết trùng `loiMayChu` (vòng 1). Chặn: trước khi
     viết hàm trả lỗi route, grep `traLoiKho(` tìm hàm dùng chung (loiMayChu / loiGhi); bỏ / đổi tên hàm → grep tên cũ ở bài thử, chú thích, hồ sơ.
  5. K1 — Đã gây: đọc "kho 1 câu / 3–405 ms · đang chờ 1 câu" thành thời gian của câu treo (vòng 3). Chặn: [CHAM] "kho n câu / m ms" chỉ đếm câu ĐÃ XONG
     (database.js:1546-1549), "đang chờ k" là câu treo. Đề xuất thêm: chú thích cạnh database.js:1580 (việc sau, việc này đã qua soát).
  6. Quy trình — Đã gây: đề xuất không chặn ghi ở "## Câu hỏi" (vòng 3). Chặn: "## Câu hỏi" chỉ cho câu CHẶN (skill_lam_viec.md, THIET_KE.md B8.6); đề xuất
     ghi mục riêng.
- BỎ:
  1. Kho nông → 3 bài lịch sử git đỏ oan: bước 1.3 của skill đã có `git fetch --unshallow` — làm theo là hết.
  2. Người gác chặn 23 lệnh: luật đã có, đọc lý do rồi làm theo (Edit / Write, script Python, công cụ Grep) — không có lỗ mới.
  3. `--day-du` một lần vượt 600 s (máy đang chạy việc khác) — chuyển chạy nền, ra 182 / 0; một lần.

## Báo cáo 7 mục
```
VIỆC:        KHO-CHAM-1 — máy chủ chậm / treo khi đọc kho Turso (ảnh món lớn treo 15–40 s)
ĐÃ SỬA:      server/database.js:1609 taoKetNoi — createClient nhận `fetch: fetchKho` (fetch của Node; gọi ở :31 và thayKetNoiNeuBan) → hết treo trả lời > 64 KiB
             server/database.js:1595 HAN_KHO { doc 9000, ghi 15000 } MỘT chỗ; :1598 fetchKho (tín hiệu huỷ qua AsyncLocalStorage, tín hiệu đã huỷ → hạn mới,
               hạn dự phòng = ghi, đo trả lời lớn nhất); :1613 coHan huỷ thật (abort); :1619 chayKho
             server/database.js query: đọc ngoài giao dịch — hạn 9 s, đọc lại 1 lần, mốc 2 × 9 + 0,2 = 18,2 s < 20 s quầy → 503 KHO_MAT_KET_NOI lời ĐỌC;
               câu ghi qua query / run / giao dịch (câu đầu, câu sau, commit) — hạn 15 s, KHÔNG gửi lại → 503 lời GHI; :1512 MA_MANG + UND_ERR_SOCKET;
               :1541 nemLoiGhi nhận quá hạn; :1580 [CHAM] thêm "trả lời lớn nhất <n> B"
             server/routes/products.js:472 GET ảnh món → loiMayChu; :280 PUT /thong-tin → loiGhi (K4)
             server/kho/duong.js:56, 155, 294, 397, 406 — 5 catch đọc → loiMayChu (503 thay 500 khi kho mất kết nối / quá hạn)
             cong_cu/thu_KHOCHAM1.js (mới, 37 ca); thu_KETNOI1.js:686 + thu_DOISOATNHANH.js:230 regex [CHAM] mới; kiem_tra_truoc_khi_giao.js thêm bài
             Code server +65 / −42 dòng (ngân sách 150). Bài thử 398 dòng — VƯỢT ngân sách 250 (máy hrana giả ~70 dòng + ca bàn 47 N5 / N6).
BÀI THỬ:     thu_KHOCHAM1 trên GỐC 5 đạt · 32 hỏng (N0, N5 là đối chứng giả lập — xanh cả hai bên; N6 "logo TREO · blob TREO · 1 MB TREO");
             sau vá 37 / 0. thu_KETNOI1 gốc 100 / 2 → 102 / 0; thu_DOISOATNHANH gốc 37 / 2 → 39 / 0 (bang_chung_do.txt).
             Đột biến 35 / 35 BẮT (ĐỐI CHỨNG xanh kc1 37/0 · kn1 102/0 · dsn 39/0). npm test PASS 178 · FAIL 0; --day-du PASS 182 · FAIL 0 (CẢNH BÁO 1 có từ trước).
ĐÃ RÀ K4:    grep "createClient" server/ → 1 chỗ tạo (database.js:1609, dùng :31 + thayKetNoiNeuBan), đã sửa
             grep "status(500)" trong Phạm vi → products.js:33/182/234 trả err.message (mocLoiKho tự đổi 503), index.js:219 có traLoiKho; kho/duong.js hết 500
               cố định; 2 chỗ products.js + 5 chỗ duong.js đã sửa. Ngoài Phạm vi (duongThe.js, am-thanh.js, khachAuth.js…) → Phát hiện
             grep "tx.execute\|tx.commit" database.js → câu đầu / câu sau / commit có hạn; rollback đi hạn dự phòng
             grep "loiDoc" code + bài thử → 0. grep "\[CHAM\]" cong_cu/ → 3 bài (thu_KHOCHAM1, thu_KETNOI1, thu_DOISOATNHANH) đều theo dạng mới
CHƯA KIỂM:   - Turso thật, Render thật (bản Node). Bản vá CHỈ có tác dụng khi TURSO_DATABASE_URL trên Render bắt đầu bằng libsql:// hoặc https:// (đi HTTP).
               Nếu là wss:// / ws:// thì thư viện đi websocket, bỏ qua `fetch` → bản vá không tác dụng mà bài thử vẫn xanh. Lỗi FetchError node-fetch đã thấy ở
               KET-NOI-1 gợi ý là HTTP. NHỜ CHAT xem TIỀN TỐ của biến (chỉ tiền tố, không chép địa chỉ / khoá).
             - Bước nâng cấp dữ liệu / tạo bảng lúc mở máy nay có trần 15 s mỗi câu — không có ca cho câu > 15 s (cỡ dữ liệu hiện nay rủi ro thấp).
             - Hạn theo MỖI câu, không theo cả yêu cầu: route nhiều câu chậm (mỗi câu < 9 s) vẫn có thể vượt 20 s của quầy.
             - Một câu đọc chính đáng 9–18 s: trước vá thành công, nay 503 (đúng chữ phiếu A2).
             - Giao dịch qua HTTP thật: T5 / T6 chạy kho file (tầng thôi chờ); người soát vòng 2 đo tay tầng huỷ (đúng) — chưa có ca chính thức.
               Câu SONG SONG trong một giao dịch: chưa rà hết route.
             - Turso commit muộn sau khi huỷ HTTP rồi quầy gửi lại chotPhien: cổng giuCho.js:163-166 + :181-184 chặn đơn thứ hai (đọc code), không có ca.
             - N6 nhận 1 MB với hạn đọc rút 300 ms — máy bận có thể đỏ oan (K2).
             - A3 (đọc theo khúc + nhớ tạm) KHÔNG làm; 2 ca nhớ tạm của A4 theo A3 → chat xác nhận (mục "Đề xuất cho chat").
             - A5 thử tay sau gộp (chat): mở ảnh món ~55 KB, logo cửa hàng, in một đơn ở trạm; log [CHAM] phải có "trả lời lớn nhất <n> B".
GIT:         (xem dòng dưới — ghi sau commit cuối)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 6 · BỎ 3 — chi tiết ở ## Bài học
```
NGHIỆM THU (đếm đủ):
- A1 ✓ — mục "Nguyên nhân" (file:dòng node_modules + bảng đo, ngưỡng 65.536 B); ca N0, N3, N5 (đối chứng), N6 (đúng câu trạm in, đỏ trên gốc).
- A2 ✓ — HAN_KHO một chỗ; đọc lại 1 lần rồi 503 lời đọc (T1, T2); ghi / giao dịch 503 lời ghi, không gửi lại (T3–T6, T14); huỷ fetch thật (T1 HUỶ THẬT, T3, T12);
  [CHAM] có byte lớn nhất (C1); hằng số so bằng (H1, H2).
- A3 — KHÔNG làm, có giải trình đo được (điều kiện của phiếu "nếu A1 chỉ ra ô lớn là thủ phạm" không xảy ra); chờ chat xác nhận.
- A4 ✓ — bài đỏ trên gốc, đột biến VS + BV 35/35, npm test + --day-du xanh, /ra-soat 3 vòng (vòng 4 sửa trong phiếu — chat soát thay), cổng: dòng dưới.
  2 ca nhớ tạm thuộc A3 → chưa có.
- A5 — sau gộp (chat).

## Cổng
node tu_chay/cong.js chay . 50d804e7^ HEAD viec/KHO-CHAM-1 (HEAD 1d1baaf5, cây sạch):
✓ CỔNG CHẠY ĐẠT

GIT (git log --oneline -2 lúc ghi báo cáo):
974ca490 KHO-CHAM-1: kiểm cuối, cổng ĐẠT, Bài học, báo cáo 7 mục
1d1baaf5 KHO-CHAM-1: bằng chứng đỏ chạy lại sau vòng sửa 4
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 974ca490

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 7129559f không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: bb7229b1
