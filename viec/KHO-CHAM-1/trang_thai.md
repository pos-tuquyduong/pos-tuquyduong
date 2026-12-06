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
| `fetchKho` lời gọi ngoài query/run có hạn dự phòng | BV-han-du-phong | T9 |
| `fetchKho` chuyển tiếp header (khoá kho `Authorization`) | VS-bo-header | T15 |
| `fetchKho` giữ mã trạng thái (trang 502 → SERVER_ERROR → đọc lại) | VS-status-200 | T16 |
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
| products.js GET ảnh → `loiMayChu` (middleware/auth.js, có traLoiKho) | BV-route-anh-mon | T1 |
| products.js PUT /thong-tin → `loiGhi` (wallets.js) (K4) | BV-route-thong-tin | T14 |
| kho/duong.js 5 catch đọc → `loiMayChu` (vòng sửa 1 bỏ `loiDoc` tự viết) | BV-loi-doc-anh-phieu, BV-loi-doc-helper-doc, BV-loi-doc-phieu, BV-loi-doc-trien-khai, BV-loi-doc-the | T11, T13 ×4 |

Kết quả (sau vòng sửa 1, lượt đầy đủ): TỔNG 33 đột biến · BẮT 33 · SỐNG 0 · HỎNG 0 · LẠC 0. Vòng sửa 1 bỏ BV-loi-doc-kho (hàm `loiDoc` không còn), thêm VS-bo-header, VS-status-200.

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
