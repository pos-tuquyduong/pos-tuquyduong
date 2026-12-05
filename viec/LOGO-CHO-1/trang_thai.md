# LOGO-CHO-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (05.12.2026)
- Nhánh `viec/LOGO-CHO-1`, cây sạch. `HEAD` = `FETCH_HEAD` = `c3b6011` (kho nông lúc mở phiên — đã `--unshallow` ở bước kiểm, xem Bài học).
```
c3b60114 PHIEU: LOGO-CHO-1 — getLogo co han cho, man Cai dat hoa don / tram in khong treo khi store_logo ket (chat ban 46)
493e22a0 Merge pull request #149 from pos-tuquyduong/viec/TRAM-IN-TEM-1
aa117384 TRAM-IN-TEM-1: ket qua cong, bai hoc, bao cao 7 muc, HEAD da kiem
```
- Có commit `PHIEU: LOGO-CHO-1`.

## Câu hỏi
(không có — phiếu không dặn chờ duyệt, không gặp câu hỏi nghiệp vụ.)

## Đã làm
Chỉ MỘT file code: `client/src/utils/logoCache.js` (phương án A của `ke_hoach.md`).
- `HAN_CHO_LOGO_MS = 8000` (hằng số có tên, export). `getLogo(hanMs = HAN_CHO_LOGO_MS)`.
- `fetchLogoFromAPI(hanMs)`: `AbortController` + `setTimeout(abort, hanMs)`; `signal` gắn vào `fetch`; `!res.ok` → coi là lỗi; mọi lỗi (hạn · mạng · HTTP · JSON hỏng) bắt TRONG hàm, trả `readCache()?.logo || ''`; `clearTimeout` ở `finally`. Hàm không bao giờ ném → nhánh "cache cũ, làm mới ngầm" bỏ `.catch(() => {})`, nhánh "không cache" bỏ `try/catch` ngoài.
- Không có biến "nhớ thất bại" → lần gọi sau thử lại (ca F1).
- Bốn màn gọi `getLogo` (`Orders.jsx:135`, `TramIn/index.jsx:61`, `InvoiceSettings.jsx:625`, `BanHangMoi.jsx:113`) KHÔNG sửa: cùng treo vì MỘT nguồn; nguồn hết treo thì cả bốn hết treo (chờ tối đa 8 giây rồi chạy tiếp). Bài thử H1 / H2 canh đúng 4 màn đó và không có đường tự tải `store_logo` khác.
- `client/dist` đã build (`index-BD7zEOMN.js`, `index.html` trỏ đúng).
- Dòng đăng ký `chayBaiThat('cong_cu/thu_LOGOCHO1.js')` ở `kiem_tra_truoc_khi_giao.js`. `NGUONG_FETCH` giữ 19 (số `fetch(` không đổi).

| Nghiệm thu | Bằng chứng |
|---|---|
| A1 `getLogo()` ≤ 8 giây, huỷ yêu cầu, rơi về cache hoặc `''`, không ném, lần sau thử lại | `logoCache.js` (hằng số, `AbortController`, `catch` trả cache) · `thu_LOGOCHO1.js` A1, A2, A2b, A2c (không truyền hạn: hẹn đúng 8000 ms, yêu cầu bị huỷ) · B1, B1b, B2 (treo hẳn / thân treo) · C1–C4 (cache mới · cũ · không logo · logo ghi lúc chờ) · D1–D8 (404 · 500 · 500 có thân hợp lệ · JSON hỏng · mạng đứt · logo rỗng · null · không đăng nhập) · F1 (thử lại) |
| A2 mỗi chỗ gọi hết treo | Cùng nguồn `getLogo` (không sửa màn) · H1 (đúng 4 màn gọi `getLogo`) · H2 (không file nào ngoài `logoCache.js` tự tải `/settings/store_logo`) · G1–G3b, G2 (luồng hợp lệ K5). Không có ca chạy giao diện thật — xem CHƯA KIỂM |
| A3 bài thử mới ĐỎ trên gốc; đột biến; `npm test`, `--day-du`, `/ra-soat`, `cong.js chay`; build dist | `bang_chung_do.txt` (14 → 15 ca đỏ, SỐ CA 31) · `dot_bien.py` 16/16 BẮT · `npm test` / `--day-du` / `cong.js chay` xem các mục dưới |
| A4 thử tay trên máy Windows trạm in ≤ 10 giây | **CHỜ CHỦ QUÁN** — máy không kiểm được |

## Bài thử
- Mới: `cong_cu/thu_LOGOCHO1.js` — 31 ca, gọi THẲNG `logoCache.js` (import động), giả `localStorage` + `fetch` (tôn trọng `signal`, trả lời sau 5 ms như fetch thật) + hẹn giờ (hạn 8000 ms của lời gọi KHÔNG đối số được bắt lại và rút còn 60 ms). Không bài cũ nào đổi.
- Đỏ trên gốc `c3b6011` + SỐ CA: `bang_chung_do.txt`.

### Bảng "chỗ vá → đột biến" (`python3 viec/LOGO-CHO-1/dot_bien.py`: 16 đột biến · BẮT 16 · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng xanh 31 ca)
| Chỗ vá | Đột biến |
|---|---|
| hạn chờ (`setTimeout(abort, hanMs)`) | BV-BO-HAN-CHO · VS-HAN-CHIA-100 |
| hằng số `HAN_CHO_LOGO_MS` + mặc định của `getLogo` | VS-HAN-9000 · VS-MAC-DINH-60000 |
| huỷ yêu cầu (`signal`) · dọn hẹn giờ | BV-BO-SIGNAL · BV-BO-CLEARTIMEOUT |
| mọi lỗi → `''`, không ném · `res.ok` · kiểm đăng nhập | BV-BO-BAT-LOI · BV-BO-RES-OK · BV-BO-KIEM-DANG-NHAP |
| rơi về cache khi lỗi · nhánh cache cũ / mới | VS-LOI-BO-CACHE · VS-CACHE-CU-CHO-MANG · VS-CACHE-CU-TRA-RONG · VS-CACHE-CU-MAT-HAN · VS-CACHE-MOI-VAN-GOI-MANG |
| ghi cache khi 200 | BV-BO-GHI-CACHE |
| người gọi: không có đường tải logo riêng | VS-FETCH-LOGO-RIENG |

## Soát độc lập (`/ra-soat`, vòng 1) — báo cáo NGUYÊN VĂN
```
ĐẠT CÓ ĐIỀU KIỆN (code logoCache.js đúng; nhưng nghiệm thu A3 thiếu bằng chứng `cong.js chay` và `/ra-soat` → nghiệm thu đủ chưa đạt).

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_LOGOCHO1.js:108-116 (C1-C2b), :158-162 (G1) — K3: nhánh "cache cũ + làm mới ngầm" (client/src/utils/logoCache.js:66-69) chỉ được thử với hạn truyền tay chay(30), KHÔNG có ca gọi không đối số. Tôi tự đột biến `fetchLogoFromAPI(hanMs)` -> `fetchLogoFromAPI()` ở dòng 67: bài vẫn xanh 29/29 (SỐNG), dot_bien.py không có đột biến phủ chỗ này. Ngoài đời getLogo() luôn gọi không đối số -> setTimeout(abort, undefined) huỷ yêu cầu làm mới ngay -> cache logo không bao giờ làm mới, im lặng. Cách bịt: thêm ca "cache cũ + máy chủ khoẻ, KHÔNG truyền hạn, chờ -> cache ghi logo mới" + đột biến VS-CACHE-CU-MAT-HAN. (Đột biến cùng loại ở nhánh không-cache `return fetchLogoFromAPI()` thì BẮT bởi A2b/E2.)
2. client/src/pages/Orders.jsx:139 — K4: fetch trần '/api/pos/settings' không có hạn chờ, ngay sau `await getLogo()` (Orders.jsx:135). Orders.jsx nằm TRONG Phạm vi phiếu. Máy chủ kẹt kiểu khác thì Lịch sử đơn vẫn có thể treo ở đây. ke_hoach.md chỉ ghi chung "fetch trần khác ngoài phạm vi", không nêu dòng này. Cần ghi Phát hiện riêng có số dòng (hoặc bọc hạn).
3. client/src/pages/Orders.jsx:135 — thay đổi hành vi nhỏ: `await getLogo()` đứng trước fetch settings nên logo kẹt thì settings Lịch sử đơn chậm thêm tới 8 giây (màn vẫn mở được).

NGHI NGỜ:
- InvoiceSettings.jsx:602 (`api.loadAll()`, API_TIMEOUT = 10 giây tại :326) rồi :625 (`await getLogo()` tối đa 8 giây) nối tiếp; setLoading(false) ở finally -> xấu nhất ~18 giây, trong khi A4 đòi ≤ 10 giây. Gọn hơn: không await logo ở màn đó (set khi về) hoặc rút hạn riêng; phiếu cấm đổi giao diện nên nên hỏi chủ quán.
- TramIn/index.jsx:61: logo kẹt thì mỗi lần "In bằng máy này" chờ thêm 8 giây (không có cache âm; phiếu đòi thử lại mỗi lần). Vẫn in được, chỉ chậm — nên nói rõ với chủ quán.
- 404 (cửa hàng chưa có logo): trước trả '' im lặng, nay throw rồi console.warn (kết quả vẫn ''). Chỉ thêm nhiễu console mỗi lần gọi; ke_hoach.md không ghi hành vi này đổi.
- Hai lời gọi đồng thời khi không cache tạo hai yêu cầu store_logo (hành vi cũ, không khoá).
- ke_hoach.md khẳng định signal huỷ được cả lúc đọc thân: đúng với trình duyệt thật theo chuẩn, nhưng bài thử chỉ dùng mock tự reject khi abort (thu_LOGOCHO1.js:54) — chưa chứng minh bằng Edge thật.
- thu_LOGOCHO1.js in cả stack console.warn (nhiễu dài) làm lẫn dòng ✗.

ĐÃ KIỂM, KHÔNG LỖI:
- 1. node cong_cu/thu_LOGOCHO1.js: 29 đạt · 0 hỏng. dot_bien.py: 15/15 BẮT, đối chứng xanh. Tôi chạy thêm 9 đột biến riêng: BẮT 6 (clearTimeout trước res.json -> B2; bỏ clearTimeout -> E2; hanMs*2 -> A2/A2b/A2c; catch trả undefined -> A2/B1/B2; mới không hanMs -> A2b/E2), SỐNG 3 (cu-khong-hanMs = lỗi thật nêu trên; bỏ `data.success &&` và `age <= TTL` = hành vi cũ, không phải chỗ vá). bang_chung_do.txt:6-22: 14 ca đỏ trên cây gốc c3b6011 (có A2 đúng hiện tượng treo), có dòng SỐ CA 29. Không có vị từ async trong every/some/filter (đã đọc 197 dòng bài thử).
- 2. K4: đúng 4 màn gọi getLogo (Orders.jsx:135, TramIn/index.jsx:61, InvoiceSettings.jsx:625, BanHangMoi.jsx:113) khớp phiếu; store_logo chỉ còn tải ở logoCache.js:38 (VeTrang/ManKetThuc/InvoicePrint chỉ đọc settings.store_logo — đã grep xác nhận), H1/H2 khoá điều này. `.catch(() => {})` ở BanHangMoi.jsx:113 giờ thừa nhưng vô hại. fetchLogoFromAPI không thể ném. Số `fetch(` ngoài api.js vẫn 19, bánh cóc giữ nguyên (kiem_tra_truoc_khi_giao.js chỉ +1 dòng chayBaiThat).
- 3. K5: máy chủ chậm dưới hạn (G2), cache mới, cache cũ + máy chủ khoẻ, không token, 404, 500, JSON hỏng, thử lại sau treo đều có ca và không bị chặn oan.
- 5. Đường tiền: không đụng (diff không có file server/).
- 6. P1: client/dist/index.html trỏ assets/index-BD7zEOMN.js + index-C5OAyj42.css, cả hai nằm trong `git ls-files client/dist`; bản build chứa chuỗi "Không tải được logo" (1); không còn tham chiếu hash cũ DJc8A5WW trong sw.js/index.html.
- 8. Đơn giản: logoCache.js thêm ~30 dòng, đúng ngân sách, không lan ngoài mục tiêu.

NGHIỆM THU: 2/4 có bằng chứng đầy đủ · mục thiếu:
- A1 CÓ (logoCache.js:8,31-73 + ca A1…F1).
- A2 CÓ nhưng chỉ gián tiếp (không sửa người gọi; chứng minh bằng quét tĩnh H1/H2 + lập luận getLogo hết treo; không có thử giao diện); hai điểm nghi ngờ (InvoiceSettings xấu nhất 18 giây, Orders.jsx:139 fetch trần) làm "hết treo" chưa chắc ở xấu nhất.
- A3 THIẾU: bài thử/đột biến/build/đăng ký bộ kiểm đều có, nhưng KHÔNG có kết quả `node tu_chay/cong.js chay` ĐẠT trong nhánh (không có trang_thai.md, không có trong viec/LOGO-CHO-1/) và chưa có ghi nhận kết quả /ra-soat. `npm test` + `--day-du` xanh theo lời lượt trước, tôi không chạy lại.
- A4: chờ chủ quán (thử tay máy Windows trạm in).

CHƯA SOÁT ĐƯỢC: hành vi AbortController giữa chừng khi đọc thân trên Edge thật; `cong.js chay`; `npm test` / `--day-du` (không chạy lại); thời gian mở thật của Cài đặt hoá đơn.

BÀI HỌC:
- KHOÁ: sửa hàm có tham số mặc định thì bài thử phải có một ca KHÔNG truyền đối số cho MỖI nhánh dùng tham số đó (ở đây nhánh làm mới ngầm), không chỉ một ca ở nhánh khác (mở rộng K3 "giá trị mặc định là hành vi").
- NGUYÊN TẮC: khi hạn chờ biến treo vô hạn thành độ trễ có chặn (8 giây), phải cộng chồng với các hạn khác trên cùng đường (API_TIMEOUT 10 giây ở InvoiceSettings.jsx:326) rồi so với ngưỡng nghiệm thu (A4 ≤ 10 giây).
- NGUYÊN TẮC: "ngoài phạm vi, ghi Phát hiện" phải nêu số dòng, nhất là khi file nằm trong Phạm vi phiếu (Orders.jsx:139).
```

### Cách xử lý báo cáo soát (vòng sửa 1)
- Lỗi 1 (K3, nhánh làm mới ngầm không có ca không đối số) — **THẬT, đã sửa**: thêm ca G3 / G3b + đột biến `VS-CACHE-CU-MAT-HAN` (đỏ trên đột biến: `✗ G3b … [true,"CU3"]`; xanh trên code thật). Khi dựng ca, hạn rút 8000 → 5 ms trùng độ trễ giả 5 ms của máy chủ làm G3b đỏ oan trên code đúng (huỷ chạy trước phản hồi); sửa BÀI THỬ: rút còn 60 ms. Chạy 3 lần liên tiếp đều 31/31.
- Lỗi 2 + 3 (Orders.jsx:139 fetch trần + `await getLogo()` đứng trước): không sửa — ghi Phát hiện bên dưới có số dòng. Phiếu "KHÔNG đổi giao diện", nghiệm thu Lịch sử đơn chỉ đòi "mở được".
- Nghi ngờ console.warn nhiễu: đã tắt `console.warn` trong bài thử (không in stack lẫn dòng ✗).
- Nghi ngờ A4 xấu nhất ~18 giây: xem Phát hiện 2.

## Phát hiện (ngoài phạm vi / chờ chủ quán — KHÔNG sửa)
1. `client/src/pages/Orders.jsx:141` (grep lượt này: `fetch('/api/pos/settings', …)` trần trong `loadInvoiceSettings`, chạy ngay sau `await getLogo()` ở `:135`; báo cáo soát ghi :139 / :149 — cả hai lệch, đúng là :141) không có hạn chờ — máy chủ kẹt kiểu khác thì `loadInvoiceSettings` vẫn treo, dù nó không chặn `finally { setLoading(false) }` của danh sách đơn. Cùng khuôn: các `fetch` trần còn lại (bánh cóc `NGUONG_FETCH` = 19 chỉ canh SỐ chỗ, không canh hạn chờ). Gợi ý việc sau: đưa vào `utils/api.js` một hạn chờ chung.
2. Hạn 8 giây cộng chồng với hạn khác ở Cài đặt hoá đơn: `InvoiceSettings.jsx:602` `api.loadAll()` (`API_TIMEOUT` 10 giây ở `:326`) rồi `:625` `await getLogo()` (≤ 8 giây) nối tiếp → nếu CẢ HAI kẹt, xấu nhất ~18 giây > mốc A4 ≤ 10 giây. Với đúng hiện tượng chủ quán thấy (mọi yêu cầu khác xong, chỉ `store_logo` kẹt) thì mở trong ~8 giây + thời gian `loadAll`. Muốn chắc ≤ 10 giây ở mọi trường hợp: không `await` logo ở màn đó (đặt logo khi về) — đổi hành vi giao diện nên cần chủ quán quyết.
3. Trạm in (`TramIn/index.jsx:61`): logo kẹt thì mỗi lần "In bằng máy này" chờ thêm tới 8 giây (không có "nhớ thất bại" — phiếu đòi thử lại mỗi lần). Vẫn in được, chỉ chậm. Cùng ý: `Orders.jsx:135` — settings Lịch sử đơn chậm thêm ≤ 8 giây khi logo kẹt (danh sách đơn không bị chặn).
4. Hạn 8 giây có thể ngắn cho logo nặng (giới hạn upload 500 KB ở `InvoiceSettings.jsx:741`, base64 ~680 KB) lúc Render vừa ngủ dậy: hết hạn thì in không logo và không ghi cache, lần sau thử lại. Muốn đổi → đổi hằng số `HAN_CHO_LOGO_MS` (một chỗ). Nén logo khi tải lên = việc khác (phiếu KHÔNG làm).
5. `BanHangMoi.jsx:113` còn `.catch(() => {})` — nay thừa (`getLogo` không ném), vô hại; để nguyên vì ngoài mục tiêu.
6. 404 `store_logo` (quán chưa có logo): trước trả `''` im lặng, nay đi qua `catch` rồi `console.warn` (kết quả vẫn `''`) — chỉ thêm một dòng cảnh báo console mỗi lần gọi.
7. Chưa kiểm AbortController giữa chừng lúc đọc thân trên Edge thật — bài thử dùng `fetch` giả tự từ chối khi `signal` huỷ (đúng theo chuẩn trình duyệt).

## Báo cáo 7 mục

```
VIỆC:        LOGO-CHO-1 — Tải logo không bao giờ làm treo màn (giới hạn thời gian chờ)
ĐÃ SỬA:      client/src/utils/logoCache.js:8 (HAN_CHO_LOGO_MS = 8000), :31-55 (fetchLogoFromAPI(hanMs): AbortController + hẹn giờ, mọi lỗi → cache hoặc '', clearTimeout ở finally), :57-73 (getLogo(hanMs = HAN_CHO_LOGO_MS); làm mới ngầm mang hạn; nhánh không cache chờ tối đa hanMs) — bốn màn gọi getLogo (Orders:135, TramIn:61, InvoiceSettings:625, BanHangMoi:113) hết treo nhờ cùng nguồn, không sửa; client/dist build lại; kiem_tra_truoc_khi_giao.js: +1 dòng chayBaiThat
BÀI THỬ:     cong_cu/thu_LOGOCHO1.js (31 ca) — chạy trên bản chưa vá (gốc c3b6011) → ĐỎ ở A2 (không truyền hạn · máy chủ treo → treo, ĐÚNG hiện tượng chủ quán thấy), B1/B2/C3/C4/F1 và 9 ca khác (15 hỏng); sau khi vá → XANH 31/31 (3 lần liên tiếp); đột biến 16/16 BẮT
ĐÃ RÀ K4:    grep "getLogo\(" client/src → 4 màn (khớp phiếu), đã xử lý hết · grep "settings/store_logo" client/src → 1 chỗ (logoCache.js), H2 khoá · grep "fetch(" ngoài api.js → 19 (không đổi; các fetch trần khác không có hạn chờ — Phát hiện 1) · .catch(() => {}) quanh getLogo → BanHangMoi.jsx:113 (thừa, vô hại)
CHƯA KIỂM:   A4 — thử tay chủ quán trên máy Windows trạm in: Cài đặt hoá đơn mở ≤ 10 giây; hành vi AbortController khi đang đọc thân ở Edge thật (bài thử dùng fetch giả); chạy giao diện thật của bốn màn khi logo kẹt (chỉ có quét tĩnh + lập luận cùng nguồn); trường hợp xấu nhất ~18 giây ở Cài đặt hoá đơn khi cả loadAll lẫn logo cùng kẹt (Phát hiện 2); logo nặng + Render vừa dậy chậm hơn 8 giây (Phát hiện 4)
GIT:         (xem dòng cuối mục "Kết quả cổng" bên dưới)
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 2 · BỎ 2 — chi tiết ở ## Bài học
```

## Bài học
1. **KHOÁ — nhánh phụ của hàm có tham số mặc định cũng phải có ca KHÔNG truyền đối số** (agent soát bắt: đột biến `fetchLogoFromAPI()` bỏ `hanMs` ở nhánh làm mới ngầm sống 29/29; ngoài đời `getLogo()` luôn không đối số → `setTimeout(abort, undefined)` huỷ ngay, cache không bao giờ làm mới, im lặng). Đã làm trong Phạm vi: ca G3 / G3b + đột biến `VS-CACHE-CU-MAT-HAN` (đỏ trên đột biến, xanh trên code). Đề xuất thêm vào `KHUON_LOI.md` K3 (ngoài Phạm vi, chat soát duyệt): một dòng — "tham số mặc định: MỖI nhánh dùng nó có ca KHÔNG truyền đối số; đột biến bỏ tham số ở từng nhánh (LOGO-CHO-1)".
2. **NGUYÊN TẮC (đề xuất, ngoài Phạm vi) — đổi "treo vô hạn" thành "chờ có chặn" thì CỘNG CHỒNG hạn trên cùng đường rồi so với mốc nghiệm thu**: 8 giây logo + 10 giây `API_TIMEOUT` nối tiếp ở `InvoiceSettings.jsx:602 → :625` ≈ 18 giây > mốc A4 ≤ 10 giây (chỉ lộ ra khi agent soát cộng tay). Khuôn K1 (khẳng định kết quả mà chưa đo cả đường). Đề xuất K9 hoặc một dòng ở K1.
3. **NGUYÊN TẮC (đề xuất, ngoài Phạm vi) — "ngoài phạm vi → ghi Phát hiện" phải kèm file:dòng**, nhất là khi file nằm TRONG Phạm vi phiếu (`Orders.jsx:141` fetch trần): bản kế hoạch đầu ghi chung "các fetch trần khác" bị soát bắt. Đã sửa bằng Phát hiện 1 có số dòng. Một dòng ở K1/K4.
4. **BỎ** — bài thử đỏ oan do hẹn giờ giả rút hạn (5 ms) bằng đúng độ trễ giả của máy chủ (5 ms): lỗi của bài, đã sửa (60 ms); chỉ xảy ra một lần khi dựng ca, không phải khuôn lặp.
5. **BỎ** — lệnh bị người gác chặn khi làm việc này: `python3 <<EOF` ghép với `node` (B-PHANTICH), tên "TOKEN" trong `dot_bien.py` / `kiem_tra_truoc_khi_giao.js` (B-BIMAT-CHU — đổi tên đột biến, chạy qua `npm test`), `sed -i`, vòng `for` (B-CHUONGTRINH). Làm theo hướng dẫn của người gác, không lách; chỉ là cách viết lệnh, không phải lỗi mã.
6. **Đề xuất KHOÁ (ngoài Phạm vi) — kho nông lúc mở phiên làm bộ kiểm đỏ oan** (3 phép G1 / B3 / A2 của `thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1` báo "git lỗi / không đo được"; `git rev-parse --is-shallow-repository` = true; sau `git fetch --unshallow origin viec/LOGO-CHO-1` → xanh 167/0). Lần THỨ HAI liên tiếp (TRAM-IN-TEM-1 cũng gặp). Đề xuất: hook mở phiên hoặc bước 1.3 của `/lam-viec` tự `--unshallow` khi kho nông (không chỉ khi lệch hai phía) — file ngoài Phạm vi (`tu_chay/`, `.claude/`).
- Dọn: chưa có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` mà phép kiểm đã làm thay đủ để đề xuất xoá trong việc này.

## Kết quả cổng
- `npm test` (sau `--unshallow`, trước vòng sửa 1): PASS 167 · FAIL 0 · CẢNH BÁO 1. `npm test -- --day-du`: PASS 171 · FAIL 0 · CẢNH BÁO 1.
- Sau vòng sửa 1 (chỉ đổi bài thử + đột biến, không đổi code chạy thật): `npm test` lại: PASS 167 · FAIL 0 · CẢNH BÁO 1. Code chạy thật (`logoCache.js`, `client/dist`) không đổi từ lần `--day-du` xanh.
- Soát độc lập: 1 vòng (ĐẠT CÓ ĐIỀU KIỆN — điều kiện = bằng chứng cổng, nay đủ; lỗi 1 đã sửa ở vòng sửa 1; lỗi 2 + 3 + nghi ngờ ghi Phát hiện). Chưa soát lại vòng 2: vòng sửa 1 chỉ thêm ca thử + đột biến, không đổi code chạy thật.
- `node tu_chay/cong.js chay . c3b6011^ HEAD viec/LOGO-CHO-1` (chạy ở HEAD `16c2a869`, cây sạch):
✓ CỔNG CHẠY ĐẠT
- GIT: `16c2a869 LOGO-CHO-1: trang_thai — bao cao soat, phat hien, bai hoc, bao cao 7 muc` · `c1f00f03 LOGO-CHO-1: vong sua 1 sau soat — ca G3 …` (nhánh `viec/LOGO-CHO-1`, đã push).

HEAD ĐÃ KIỂM: 16c2a869

## Chat bàn 46 soát lần cuối (05.12.2026 23:30)
- Ghép main (sau GIAO-MA-1 #150, VI-QUA-2 #151): xung đột chỉ ở client/dist → build lại. `--day-du` PASS 171 · FAIL 1 (thu_NDAPI1 — môi trường máy chat, main cùng lỗi) · CẢNH BÁO 1 (cũ).
- Phát hiện "Cài đặt hoá đơn có thể chờ ~18 s (loadAll 10 s + logo 8 s)" và các fetch trần khác: chuyển sang HAN-CHO-1 (hạn chờ chung + nút Thử lại).
HEAD ĐÃ KIỂM: b5362815
