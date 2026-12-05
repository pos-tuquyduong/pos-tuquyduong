# LOGO-CHO-1 — kế hoạch

Phiếu không dặn "chờ duyệt kế hoạch" → làm thẳng tới hết.

## Đã đọc (lượt này)
- `client/src/utils/logoCache.js`: `fetchLogoFromAPI` gọi `fetch('/api/pos/settings/store_logo')` KHÔNG có thời hạn; `getLogo()` nhánh "không có cache" `await` nó → treo thì treo mãi.
- Người gọi `getLogo` (grep `getLogo|store_logo` trong `client/src`): `Orders.jsx:135` (await), `TramIn/index.jsx:61` (`Promise.all`), `InvoiceSettings.jsx:625` (await trong try, trước `finally { setLoading(false) }`), `BanHang/BanHangMoi.jsx:113` (`.then`, có `.catch`). `VeTrang.jsx`, `ManKetThuc.jsx`, `InvoicePrint.jsx` chỉ ĐỌC `settings.store_logo`, không gọi mạng.
- Cả bốn chỗ chỉ treo vì MỘT nguồn: `getLogo()` không có hạn. Sửa nguồn là hết treo ở cả bốn.

## Phần 1 — `getLogo` có hạn chờ (A1)
| | Phương án A (chọn) | Phương án B |
|---|---|---|
| Cách làm | `AbortController` + `setTimeout(abort, hanMs)` ngay trong `fetchLogoFromAPI`; mọi lỗi (hạn · mạng · HTTP lỗi · JSON hỏng) bắt trong chính hàm đó, trả `logo trong cache || ''`; `getLogo(hanMs = HAN_CHO_LOGO_MS)` | `Promise.race([fetch…, hẹn giờ])` ở `getLogo`, không huỷ yêu cầu |
| File / dòng | 1 file · ~+18 dòng | 1 file · ~+10 dòng |
| Rủi ro | `signal` do `fetch` thật tôn trọng (trình duyệt), kể cả lúc đang đọc thân | Yêu cầu vẫn treo ngầm giữ kết nối; phiếu đòi "huỷ yêu cầu (AbortController)" → trái phiếu |
→ Chọn A (phiếu đòi AbortController). `HAN_CHO_LOGO_MS = 8000` là hằng số có tên, `export` để bài thử khoá đúng 8000. Không có biến "nhớ thất bại" → lần gọi sau thử lại bình thường.
Số `fetch(` trong `client/src` ngoài `api.js` KHÔNG đổi (vẫn 1 ở logoCache) → bánh cóc `NGUONG_FETCH` giữ nguyên.

## Phần 2 — bốn chỗ gọi (A2)
- Phương án A (chọn): KHÔNG đổi code người gọi — `getLogo` hết treo thì cả bốn hết treo (chờ tối đa 8 giây, rồi Cài đặt hoá đơn hiện nội dung / trạm in vẫn in không logo / Lịch sử đơn mở được / Bán hàng không bao giờ bị chặn). 0 dòng.
- Phương án B: đổi từng nơi để không `await` logo (cập nhật logo ngầm). Nhiều dòng, đụng 4 file giao diện, đổi cách hiện (logo nháy vào sau), phiếu "KHÔNG đổi giao diện" → bỏ.
- Canh K4: bài thử quét tĩnh — đúng 4 file gọi `getLogo`, KHÔNG file nào ngoài `logoCache.js` tự `fetch` `store_logo` (có chỗ mới mọc ra → đỏ, buộc rà lại).

## Ca thử (`cong_cu/thu_LOGOCHO1.js`) ↔ Nghiệm thu
Gọi THẲNG `client/src/utils/logoCache.js` (import động), giả `localStorage` + `fetch`; hẹn giờ giả để KHÔNG chờ 8 giây thật.
- A1 mặc định: không truyền hạn → hẹn giờ đúng 8000 ms (bắt `setTimeout` toàn cục, ca KHÔNG truyền đối số — K3); hằng số export = 8000.
- A1 treo (không bao giờ trả lời): trả `''` ≤ hạn nhỏ; `signal.aborted` = true (huỷ yêu cầu); không ném.
- A1 thân treo (đã có đầu trả lời, `json()` không xong): cùng kết quả.
- A1 cache còn mới + treo → trả cache, KHÔNG gọi mạng; cache cũ (≥ 24h) + treo → trả cache NGAY, refresh ngầm bị huỷ, cache không bị xoá.
- A1 trả cache khi lỗi: fetch ghi cache logo (người gọi khác xong trước) rồi lỗi → trả logo trong cache.
- A1/A3 lỗi: 404 · 500 (kể cả thân JSON hợp lệ có logo — chặn "bỏ kiểm `res.ok`") · JSON hỏng · mạng đứt · không có token · `data.value` rỗng → `''`.
- A3 đường thường 200 → trả logo + GHI cache; không còn hẹn giờ treo (`clearTimeout`).
- A1 lần sau thử lại: sau một lần treo, lần gọi kế (máy chủ khoẻ lại) trả logo thật.
- A2 tĩnh: đúng 4 file gọi `getLogo`; không `fetch` `store_logo` ngoài `logoCache.js`; `InvoiceSettings` / `TramIn` / `Orders` không có đường "chờ logo" khác ngoài `getLogo`.
- K5 luồng hợp lệ phải KHÔNG bị chặn: cache còn mới (không đụng mạng) · 200 bình thường · cache cũ + máy chủ khoẻ (trả cache, refresh ngầm ghi cache mới).

## Đột biến (`dot_bien.py`) — mỗi chỗ vá một VS- và BV-
Hạn (`BV-BO-HAN-CHO`, `VS-HAN-9000`), mặc định (`VS-MAC-DINH-60000`), huỷ (`BV-BO-SIGNAL`), `res.ok` (`BV-BO-RES-OK`), nuốt cache (`VS-LOI-BO-CACHE`, `VS-CACHE-CU-CHO-MANG`), ghi cache (`BV-BO-GHI-CACHE`), dọn hẹn giờ (`BV-BO-CLEARTIMEOUT`), ném lỗi (`BV-BO-BAT-LOI`), và `VS-FETCH-LOGO-RIENG` cho phép quét tĩnh.

## Việc kèm
`kiem_tra_truoc_khi_giao.js`: một dòng `chayBaiThat('cong_cu/thu_LOGOCHO1.js')`. `(cd client && npm run build)`.

## Ngoài phạm vi (ghi Phát hiện, không làm)
Các `fetch` trần khác trong `client/src` cũng không có hạn chờ (bánh cóc `NGUONG_FETCH` đang canh số, không canh hạn). Không nén logo, không đổi máy chủ.
