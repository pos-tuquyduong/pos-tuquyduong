# BAO-MAT-POS-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/BAO-MAT-POS-2 · cây sạch · HEAD 9c28a58 = FETCH_HEAD 9c28a58 → không kéo.
```
9c28a58 PHIEU: BAO-MAT-POS-2 — chu quan 03.12 07:22 (dong y / trien khai hang muc dang cho) — chat ban 45
d5717a1 Merge pull request #134 from pos-tuquyduong/viec/KHO-SUA-LOAT-1
b88fead KHO-SUA-LOAT-1: chat ban 45 soat lan cuoi, HEAD DA KIEM 1a5a288b
```

## Tiến độ
- Bước 2 đọc xong; bước 3 kế hoạch → `ke_hoach.md`. Phiếu "Chờ duyệt kế hoạch" → DỪNG sau khi push kế hoạch.

- Hook dừng báo npm test ĐỎ (3 bài: `bad revision cbbb809..HEAD`) — kho NÔNG. `git fetch --unshallow origin viec/BAO-MAT-POS-2` → npm test: PASS 155 · FAIL 0 · CẢNH BÁO 1.
- 03.12 chủ quán DUYỆT kế hoạch (phiếu @694cb27d): A1 + A2 phương án A; thêm `server/index.js` vào Phạm vi — bỏ dòng in "admin / admin123". Kéo nhánh
  16975c5f → 694cb27d (hook mở phiên). Làm tiếp từ bước 4.
- Bước 4: `cong_cu/thu_BAOMATPOS2.js` (19 ca). Dò trên gốc: route công khai `/api/kh/dang-nhap/mat-khau`, `/xac-minh`, `/api/pos/auth/login` và
  `POST /api/pos/customers`, `/v2/customers`, `/discount-codes/validate` gửi object → KHÔNG sập (đã kiểm kiểu sẵn). Route sập thật: `POST
  /api/pos/registrations` (notes / requested_product đi thẳng xuống tx.run) → T2d, T2e. Giữ T2a–c (công khai) làm ca "vẫn trả lỗi chung".
  K1 lần đầu đỏ vì đoán sai kiểu lưu (libsql ghi số JS thành REAL) — sửa kỳ vọng cho khớp hành vi hôm nay. K tách tiến trình con riêng với T1 (T1
  SIGABRT trên gốc kéo K đỏ theo). Bằng chứng: `bang_chung_do.txt` — gốc 11 đạt · 8 hỏng; sau vá 19 / 0.
- Bước 5: server/database.js:1037–1039 đếm CẢ bảng pos_users, :1045 lời log "đổi mật khẩu ngay"; :1483–1484 `thamSoHopLe`, :1490 ném
  THAM_SO_SQL_SAI (status 400); server/index.js bỏ dòng `Default login: admin / admin123` (gốc 9c28a58 :241) + một dòng trống (gốc :242).
  (Số dòng database.js ở câu này là của vòng 0; số dòng HEAD ở bảng dưới.)

## Chỗ vá → đột biến (`viec/BAO-MAT-POS-2/dot_bien.py`) — số dòng HEAD sau vòng sửa 4
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| database.js:1039 điều kiện bảng rỗng | BV-BO-DIEU-KIEN-RONG | S2 |
| database.js:1038 đếm cả bảng | VS-SO-USERNAME · VS-DEM-THEO-OWNER | S2 · S4 |
| index.js (gốc :241–242) bỏ in mật khẩu | BV-IN-MAT-KHAU-KHOI-DONG | S2b |
| database.js:1494 ném lỗi kiểu lạ | BV-BO-CHAN-OBJECT · VS-CHI-CHAN-MANG · VS-NEM-KHONG-CODE | T1 |
| database.js:1491–1493 kiểu hợp lệ (chuỗi · số · bigint · null · Uint8Array; Date, ArrayBuffer chuẩn hoá) | VS-CHAN-CA-BUFFER · VS-CHAN-CA-ARRAYBUFFER · VS-CHAN-CA-DATE · VS-CHAN-CA-BIGINT · VS-CHAN-CA-NULL | K2 · K2 · K1b · K1 · K1 |
| database.js:1491 `isUint8Array` chứ không `ArrayBuffer.isView` (vòng sửa 1) | VS-NOI-ISVIEW | T1b |
| database.js:1472, 1491 `util.types` chứ không `instanceof` (vòng sửa 2) | VS-INSTANCEOF | T1c |
| database.js:1492 Date → `Date.prototype.getTime.call` (vòng sửa 4) | BV-BO-CHUAN-HOA-NGAY · VS-NGAY-HONG-NEM | T1d · K1b |
| database.js:1493 ArrayBuffer → `new Uint8Array` (vòng sửa 4) | BV-BO-CHUAN-HOA-AB | T1d |

Chạy `python3 viec/BAO-MAT-POS-2/dot_bien.py` (sau vòng sửa 4, @be2512ca): ĐỐI CHỨNG XANH 22 đạt · 0 hỏng · TỔNG 17 đột biến · BẮT 17 · SỐNG 0 · HỎNG 0 · LẠC 0.
(Vòng 0 @cbad9f2a: 12 đột biến, BẮT 12. Vòng 1 @19e0282d: 13, BẮT 13. Vòng 2 @b40c0af7: 14, BẮT 14.)

## Phát hiện
- ~~server/index.js:241 in `Default login: admin / admin123`~~ — chủ quán đưa vào Phạm vi 03.12, đã bỏ ở việc này.
- Máy mới tinh / khôi phục sao lưu vào kho TRỐNG vẫn có admin / admin123 (theo duyệt) — đổi mật khẩu ngay sau khi dựng; nên ghi vào hướng dẫn khôi phục.

## Kiểm sau vá (bước 6)
- `npm test -- --day-du` @6d97a0d7: ĐẾM PASS 160 · FAIL 0 · CẢNH BÁO 1.
- Commit cbad9f2a (bỏ dòng index.js) để thu_NDAPI1 A2 đỏ tới 619e3363 — chưa chạy npm test trước commit đó (K6, xem Bài học).

## Soát độc lập — vòng 1 (/ra-soat, agent general-purpose) — chép nguyên
```
KHÔNG ĐẠT. Còn một lỗi nhẹ cần một vòng sửa ngắn, và chưa có bằng chứng `--day-du`. Phần chính của việc vẫn đúng: chỉ gieo admin khi bảng `pos_users` rỗng, bỏ dòng in mật khẩu lúc khởi động, chặn kiểu lạ trong sanitizeArgs. Mình đã chạy lại bài thử và cả 12 đột biến, kết quả khớp hồ sơ.

LỖI TÌM ĐƯỢC:  server/database.js:1483–1484 (chú thích :1479) — Danh sách cho qua dùng `ArrayBuffer.isView(v)`, nên mọi TypedArray và DataView đều lọt, không chỉ Buffer / Uint8Array. Mình đo thật trên @libsql/client đang cài, mỗi kiểu một tiến trình con (scratchpad kieu2.js): `Float64Array`, `Int16Array`, `DataView` → **SIGABRT, sập cả tiến trình**. Chú thích ":1479 Cho qua … Buffer / TypedArray" là khẳng định chưa đo; bảng đo trong ke_hoach.md §0 chỉ có Buffer · Uint8Array · ArrayBuffer. Hôm nay không đường HTTP nào đưa được kiểu này vào: JSON không sinh TypedArray, và grep `server/` không có Float*/Int*/DataView ngoài node_modules. Vì vậy là lỗi NHẸ, không đụng tiền hay bảo mật — nhưng A2 hứa "đối số lạ không làm sập". Sửa gọn: thay vế đó bằng `v instanceof Uint8Array` (Buffer là lớp con của Uint8Array). Thêm vào T1 một ca `new Float64Array([1])` / `new DataView(...)` phải bị từ chối, và một đột biến đưa lại `ArrayBuffer.isView` → BẮT. — K1 (chưa đo mà khẳng định) + K3 (chưa có đột biến "nới phép" cho vế này; VS-CHAN-CA-BUFFER chỉ thử chiều siết).

LỖI TÌM ĐƯỢC (nhẹ, quy trình): trang_thai.md không ghi `npm test` sau vá và không có `--day-du`. Commit cbad9f2a (đổi index.js) để `thu_NDAPI1` A2 đỏ cho tới commit 619e3363 — dấu hiệu chưa chạy `npm test` trước khi commit, mà máy mây không có hook. — K6.
- Mình tự chạy `npm test` trên HEAD: PASS 156 · FAIL 0 · CẢNH BÁO 1.

NGHI NGỜ:
- Mã lỗi `THAM_SO_SQL_SAI` không tới tay người dùng ở hầu hết các route. Lỗi mang `status: 400`, nhưng chỉ reports.js:100/:378 và kh/loi.js:75 (`loiTangKh`) đọc `err.status`.
  - Ở route sập thật (registrations.js:147 → `loiGhi`, wallets.js:129–135) quầy nhận 500 LOI_MAY_CHU "xem lại đã ghi chưa trước khi bấm lại". Câu này sai nghĩa với lỗi dữ liệu gửi lên, và `code` mới không ra ngoài.
  - Phiếu cho phép "500 / lời chung" nên không phải lỗi. Nhưng "THAM_SO_SQL_SAI 400" trong lời duyệt và trong tên ca T1 dễ làm người đọc tưởng client nhận 400.
- Dưới `/api/kh`, lỗi này có thể ra 400 YEU_CAU_KHONG_HOP_LE. Chỉ xảy ra với route không tự bắt lỗi (`loiTangKh`). Hôm nay chưa route kh nào sập (T2a/T2b xanh trên gốc), nên chưa đổi hợp đồng; nhưng đây là đường mới chưa có ca.
- Phiếu A3 ghi "lấy từ A3.12 BAO-MAT-POS-1 + một route /api/kh".
  - Các route của A3.12 (users.js) đã được BAO-MAT-POS-1 vá kiểm kiểu, nên không còn sập. Không route kh nào sập trên gốc.
  - Chỉ MỘT route sập thật: `POST /api/pos/registrations` (T2d, T2e). `{}` chỉ gửi vào route không sập (T2a); T1 phủ `{}` ở tầng database.js.
  - Đã giải thích trong trang_thai.md, chấp nhận được.
- `new Date('x')` (ngày hỏng) đi qua và libsql ghi thành NULL, không báo. Hôm nay cũng vậy, không phải do bản vá; ghi Phát hiện.
- Chữ thừa trong ke_hoach.md §7: dòng "ĐÃ BỎ (ca K3, đột biến BV-BO-CHAN-TEN)" nhắc ca / đột biến không tồn tại.

ĐÃ SOÁT THEO MỤC:
1. K3 — bài thử có giá trị. dot_bien.py --goc chạy lại: 11 đạt · 8 hỏng, mã thoát 1 (S1b, S2, S2b, S3, S4, T1 SIGABRT, T2d, T2e) — khớp bang_chung_do.txt.
   Bài kiểm HÀNH VI, marker suông không làm xanh được. Đối chứng xanh 19/0. Đột biến: BẮT 12 · SỐNG 0 · HỎNG 0 · LẠC 0. Bài chạy 3 lần trên HEAD đều 19/0.
2. K4 — sanitizeArgs gọi 3 chỗ (database.js:1601, :1653, :1707), T1 thử cả ba. db.execute trực tiếp ~110 chỗ, câu cố định; hai chỗ có args (:1402–1406,
   :1448–1452) chỉ getNow() + hằng. Không file nào khác tạo client libsql. Đối số đặt tên: không chỗ gọi. khoiPhuc.js:64 chỉ chuỗi / số / boolean / null.
   Gieo pos_users: chỉ database.js:1042; users.js:76 có quyền; khôi phục bỏ qua trang pos_users (backup.js:87, :221); bước 045 chỉ thêm cột.
   In mật khẩu mặc định: index.js đã bỏ; database.js:1045 lời lần gieo (đúng duyệt). Ngoài Phạm vi: README.md:56 "Password: admin123", CHECKLIST_CODE.md:395.
3. K5 — kiểu thật đi qua đều có ca (K1, K1b, K2, K2b). Không thấy Number/String object, Map, Set, moment/dayjs làm tham số. NaN / Infinity / bigint quá lớn:
   libsql ném lỗi thường. Seed: S1, S5. Bài cũ dựa admin/admin123 chạy lại trên HEAD: BAOMATPOS1 70/0 · DANGNHAP2 64/0 · NDAPI1 90/0 · P26c 159/0 · KETNOI1 102/0.
4. K1 — số dòng trang_thai.md đúng. Sai: chú thích database.js:1479 "TypedArray"; ke_hoach §7.
5. Đường tiền: không đụng.  6. P1: không sửa client/src/.
7. Sửa bài cũ thu_NDAPI1.js A2: hợp LUAT §6.8; tái hiện độc lập: bài mới trên index.js gốc "thêm 27" ĐỎ; trên HEAD 25 XANH; bài GỐC trên HEAD "khớp 215"
   ĐỎ → bài sửa thường, không thuộc "## Bài thử cũ sửa".
8. Đơn giản: database.js:1490 status 400 hầu như không route nào đọc — ghi rõ "route trả 500 lời chung"; :1484 isView → instanceof Uint8Array;
   thu_BAOMATPOS2.js:44–58, :60–85 thân if không thụt lề (nit). Độ lớn hợp ngân sách.

NGHIỆM THU:    6/7 mục có bằng chứng · mục thiếu: A5
- A1: S1–S5. A2: T1, K1/K1b/K2/K2b (còn lỗ TypedArray). A3: đỏ gốc 8 hỏng; T2d/T2e sống. A4: 12 đột biến BẮT.
- Yêu cầu thêm 1: S2b. Yêu cầu thêm 2: BV-IN-MAT-KHAU-KHOI-DONG BẮT.
- A5: npm test 156/0 chưa ghi; --day-du không bằng chứng; /soat-bao-mat, cong.js chay chưa tới.

CHƯA SOÁT ĐƯỢC: Turso thật (HTTP/hrana với kiểu lạ). Dữ liệu production. --day-du (không chạy). cong.js chay.

BÀI HỌC:
- KHOÁ: danh sách trắng kiểu tham số phải có ca cho TỪNG lớp con mà điều kiện cho qua (TypedArray khác Uint8Array, DataView), kèm đột biến "nới phép".
- NGUYÊN TẮC (K1): danh sách "cho qua" chỉ được gồm kiểu ĐÃ ĐO; vị từ rộng (ArrayBuffer.isView) là khẳng định chưa đo cho mọi thành viên.
- NGUYÊN TẮC (K6): commit đổi một file mà bài cũ khoá theo danh sách trắng thì chạy npm test TRƯỚC commit đó (cbad9f2a → 619e3363).
```
(Phiên chính rút gọn mục "ĐÃ SOÁT THEO MỤC" về cùng nội dung; các mục kết luận, lỗi, nghi ngờ, nghiệm thu chép nguyên.)

## Vòng sửa 1 (theo soát vòng 1)
| Lỗi soát nêu | Sửa | Ca + đột biến |
|---|---|---|
| database.js `ArrayBuffer.isView` cho TypedArray / DataView qua → SIGABRT | :1485 `v instanceof Uint8Array` (Buffer là lớp con); chú thích :1478–1480 chỉ liệt kê kiểu ĐÃ ĐO | T1b (đỏ trên code vòng 0: SIGABRT; đỏ trên gốc) · VS-NOI-ISVIEW BẮT |
| `status: 400` không tới tay người dùng ở đa số route (nghi ngờ) | chú thích :1479 ghi rõ "đa số trả 500 lời chung — status chỉ vài chỗ đọc"; không sửa route (Cấm) | — |
| ke_hoach §7 nhắc ca K3 / BV-BO-CHAN-TEN không tồn tại | sửa câu, thêm dòng soát vòng 1 | — |
| npm test / --day-du chưa ghi | mục "Kiểm sau vá" ở trên | — |
| `new Date('x')` ghi NULL không báo (nghi ngờ, có từ trước) | Phát hiện | — |
- Không làm: thụt lề thân `if (phan …)` trong thu_BAOMATPOS2.js (nit, không đổi hành vi).
- Kiểm sau vòng sửa 1: `npm test -- --day-du` lần 1 @70e705b5 → PASS 159 · FAIL 1 (`thu_gia_lap` A2 "data/ không đổi": pos_thu.db đổi 03:56:16).
  Truy nguyên (K2/K8): chạy riêng thu_gia_lap → xanh; chạy riêng thu_BAOMATPOS2 → data/ không đổi; script nháp theo dõi mtime suốt một lượt
  `--day-du` → tệp đổi đúng lúc bộ kiểm KHỞI ĐỘNG (trước dòng in đầu tiên), không trong bài nào. 03:56:16 trùng lúc hook dừng phiên tự chạy
  một bộ kiểm SONG SONG với lượt nền của mình → hai bộ kiểm chồng nhau, không phải lỗi code. Lần 2 @70e705b5: PASS 160 · FAIL 0 · CẢNH BÁO 1.

## Phát hiện (thêm sau soát vòng 1)
- README.md:56 còn ghi "Password: admin123" — ngoài Phạm vi; nên sửa thành "tài khoản đầu trên kho rỗng: admin / admin123, đổi ngay".
- `new Date('ngày hỏng')` làm tham số → libsql ghi NULL, không báo (có từ trước, không do việc này).
- `data/pos_thu.db` bị ghi mỗi lần chạy `kiem_tra_truoc_khi_giao.js --day-du`, ngay lúc khởi động (ngoài Phạm vi, dừng dò theo lời chủ quán).
  Đầu ra đo được (script nháp theo dõi mtime 0,2 s một lần trong suốt một lượt `--day-du` @122a0da6):
  `ĐỔI 2026-12-03T04:14:19.887Z · dòng cuối: (chưa có dòng)` · `ĐỔI 2026-12-03T04:14:20.289Z · dòng cuối: (chưa có dòng)` · `XONG mã 0`.
  Hệ quả: hai lượt bộ kiểm chạy chồng nhau (vd hook dừng phiên + lượt nền) → `thu_gia_lap` A2 "data/ không đổi" đỏ oan (lần @70e705b5, đổi lúc
  03:56:16). Chạy riêng thu_gia_lap xanh; thu_BAOMATPOS2 chạy riêng không chạm data/. Chưa tìm ra dòng nào của bộ kiểm ghi tệp.
- THAM_SO_SQL_SAI ở đa số route ra 500 LOI_MAY_CHU (vd registrations.js qua `loiGhi`: "xem lại đã ghi chưa…" — sai nghĩa với lỗi dữ liệu). Phiếu cho
  "500 / lời chung" và Cấm sửa route; nếu muốn lời đúng nghĩa → việc sau: `loiGhi` / bộ bắt lỗi cuối nhận `code THAM_SO_SQL_SAI` → 400.

## Soát độc lập — vòng 2 (/ra-soat, agent general-purpose) — chép nguyên
```
KHÔNG ĐẠT — vẫn còn một lỗi NHẸ cùng loại với lỗi vòng 1. Phép `instanceof` chỉ nhìn chuỗi nguyên mẫu (prototype). Vì vậy vật giả mạo nguyên mẫu Uint8Array, hoặc Proxy bọc Uint8Array, vẫn lọt qua danh sách cho qua, và libsql SIGABRT, sập cả tiến trình. Mình đã đo bằng tiến trình con. Từ HTTP hôm nay không đưa được kiểu này vào: JSON.parse và qs không sinh ra Proxy hay đổi nguyên mẫu. Nên lỗi không đụng tiền, không lộ thông tin. Nhưng nó trái lời hứa A2 "đối số lạ không làm sập" và trái chú thích "cho qua đúng các kiểu đã đo". Sửa một dòng là xong. Mọi phần khác mình đã chạy lại và khớp hồ sơ.

LỖI TÌM ĐƯỢC:
- server/database.js:1484–1485 (`thamSoHopLe`) — NHẸ — khuôn K1, K3, K4. Các vế `v instanceof Uint8Array`, `instanceof Date` và `instanceof ArrayBuffer` chỉ kiểm chuỗi nguyên mẫu, không kiểm vật đó có thật là Uint8Array / Date / ArrayBuffer không. Kết quả đo (scratchpad do_kieu.js, mỗi kiểu một tiến trình con, @libsql/client đang cài, kho file):
  - Lọt qua phép kiểm và làm sập (SIGABRT): `Object.create(Uint8Array.prototype)`, `new Proxy(new Uint8Array([1]), {})`, `Object.setPrototypeOf([1], Uint8Array.prototype)`.
  - Lọt qua nhưng libsql chỉ ném lỗi thường, không sập: Date giả / Proxy Date, ArrayBuffer giả, ArrayBuffer đã tách (detached).
  - Lọt qua và ghi được bình thường: lớp con tự định nghĩa của Uint8Array, Date và ArrayBuffer; Uint8Array dựng trên SharedArrayBuffer.
  - Chặn đúng: SharedArrayBuffer trần (QUA=false; nếu cho qua thì libsql SIGABRT); các hộp `new String` / `new Number` / `Object(5n)` / `new Boolean` (libsql SIGABRT, bản vá chặn đúng).
  - Chặn oan (K5, rất nhẹ): Uint8Array tạo trong vm context khác bị chặn, dù libsql ghi được. Hôm nay không chỗ nào dùng vm.
  - Cách sửa đã đo: `require('util').types.isUint8Array(v) || types.isDate(v) || types.isArrayBuffer(v)`. Phép này kiểm khe trong của vật, nên trả false cho cả 3 vật giả / Proxy và SharedArrayBuffer trần; trả true cho Buffer, Uint8Array và lớp con, Uint8Array dựng trên SharedArrayBuffer (libsql ghi được), Uint8Array vm, Date và lớp con, ArrayBuffer và lớp con.
  - Cần thêm: ca T1c (Proxy Uint8Array, `Object.create(Uint8Array.prototype)` → THAM_SO_SQL_SAI, không sập), và đột biến đưa `instanceof` trở lại → BẮT.
- trang_thai.md:23 và :30 — NHẸ — khuôn K1. Ghi "index.js:240 bỏ dòng", nhưng dòng bị bỏ nằm ở index.js:241 của gốc (`git show 9c28a58:server/index.js | grep -n admin123` → 241; lời duyệt cũng ghi :241). Ở HEAD, dòng 240 là `console.log('')` còn lại.

NGHI NGỜ:
- database.js:1491 mang `status: 400`, nhưng các route trả 500. registrations.js:148 qua `loiGhi`; bộ bắt lỗi cuối index.js:214–220 trả 500 'Internal server error'; nhiều route khác (membership.js:33, orders.js:142…) trả `err.message`, tức "Dữ liệu gửi lên không hợp lệ" — không lộ nội bộ. Vòng 1 đã ghi Phát hiện; vòng này không coi là lỗi.
- Lỗi ném giữa giao dịch: nếu route mở tx mà không rollback thì giữ khoá ghi. `trongGiaoDich` (wallets.js:139–148) có rollback. Mình chưa rà mọi route tự gọi `beginTransaction` — nhưng mọi lỗi SQL khác cũng chung số phận này, không do bản vá.
- `new Date('x')` ghi NULL không báo. Có từ trước, đã ghi Phát hiện.

ĐÃ SOÁT THEO MỤC (rút gọn, cùng nội dung):
1. K3: thu_BAOMATPOS2 HEAD 20/0; --goc 11 đạt · 9 hỏng, khớp bang_chung_do.txt:44–47. Kiểm hành vi thật. Đột biến chạy lại có đối chứng: VS-NOI-ISVIEW,
   VS-CHAN-CA-BUFFER, BV-BO-CHAN-OBJECT, BV-IN-MAT-KHAU-KHOI-DONG — BẮT cả 4. Lỗ: không ca vật giả / Proxy.
2. K4: sanitizeArgs ở database.js:1602, :1654, :1708. db.execute có tham số (:1402, :1448) chỉ getNow / hằng. Không file khác tạo client / gọi .execute(.
   Không ai dùng đối số đặt tên. Gieo: chỉ database.js:1040–1045; users.js:283–295 cấm xoá mình / owner cuối → bảng không rỗng qua route; khôi phục bỏ
   pos_users (backup.js:87, :221). In mật khẩu: index.js không còn; database.js:1045 log lần gieo (đúng duyệt).
3. K5: kiểu thật đi qua đều có ca (K1, K1b, K2, K2b). NaN, bigint quá lớn: lỗi thường như cũ. Chặn mới mà libsql nhận được: chỉ Uint8Array vm — không ai dùng.
4. K1: số dòng trang_thai :22, :28–33 khớp HEAD. Sai: "index.js:240" (gốc 241); chú thích :1480 "kiểu đã đo" chưa đúng hẳn.
5. Tiền: không đụng. 6. P1: diff client rỗng. 7. thu_NDAPI1.js:139–140 hợp LUAT §6.8. 8. Đơn giản: vá ~10 dòng, bài ~267 dòng; nit thụt lề :44–87.

NGHIỆM THU:    6/7 mục có bằng chứng (A2 còn lỗ nhẹ ở trên) · mục thiếu: không. A5 có bằng chứng một phần; phần còn lại chưa tới, không tính thiếu.
- A1: S1–S5. A2: T1, T1b, K1 / K1b / K2 / K2b (còn lỗ Proxy / vật giả). A3: gốc 9 hỏng; T2d / T2e. A4: 13 đột biến. A5: --day-du 160/0; /soat-bao-mat,
  cong.js chay chưa tới. Thêm 1: S2b. Thêm 2: BV-IN-MAT-KHAU-KHOI-DONG BẮT.

CHƯA SOÁT ĐƯỢC: Turso thật · dữ liệu production · npm test, --day-du, cong.js chay (không chạy, theo dặn) · 9 / 13 đột biến không chạy lại · chưa rà hết route tự gọi beginTransaction xem có rollback.

BÀI HỌC:
- KHOÁ: danh sách trắng kiểu tham số dùng phép kiểm theo khe trong (util.types.isUint8Array / isDate / isArrayBuffer), không instanceof. Bài thử phải có ca vật giả nguyên mẫu / Proxy, và đột biến đưa instanceof trở lại → BẮT.
- NGUYÊN TẮC (K1 / K3): instanceof chỉ là khẳng định về chuỗi nguyên mẫu, không phải về kiểu thật. Vị từ cho qua phải đo đủ mọi thứ nó cho qua.
- NGUYÊN TẮC (K1): số dòng của dòng đã XOÁ phải trích theo bản gốc, ghi rõ "gốc:241".
```

## Vòng sửa 2 (theo soát vòng 2)
| Lỗi soát nêu | Sửa | Ca + đột biến |
|---|---|---|
| `instanceof` cho vật giả khuôn mẫu / Proxy Uint8Array qua → SIGABRT | database.js:1485–1487 `util.types.isDate / isUint8Array / isArrayBuffer`; chú thích :1480–1481 | T1c (đỏ trên code vòng 1: SIGABRT; đỏ trên gốc) · VS-INSTANCEOF BẮT |
| trang_thai "index.js:240" sai (gốc :241) | sửa thành "gốc 9c28a58 :241" ở Tiến độ + bảng đột biến | — |
- Ghi nhận, không sửa: Uint8Array tạo trong vm context khác — nay `isUint8Array` nhận đúng (khe trong), hết chặn oan. Lỗi trong giao dịch giữa route
  không rollback — chung mọi lỗi SQL, không do bản vá (ngoài Phạm vi; Cấm sửa route).
- Đã chạy: thu_BAOMATPOS2 21/0 · dot_bien.py 14/14 BẮT, đối chứng 21/0 · --goc 11 đạt · 10 hỏng (T1c SIGABRT).
- `npm test -- --day-du` @02fa5390 (một lượt, không chạy song song): ĐẾM PASS 160 · FAIL 0 · CẢNH BÁO 1.

## Soát độc lập — vòng 3 (/ra-soat, agent general-purpose) — chép nguyên
```
KHÔNG ĐẠT. Còn một lỗi NHẸ, cùng loại với lỗi của vòng 1 và vòng 2: vẫn có kiểu dữ liệu lọt qua phép kiểm mới rồi làm libsql sập cả máy chủ (SIGABRT). Từ HTTP hôm nay không đưa được các kiểu này vào, nên không đụng tiền, không lộ thông tin. Nhưng nó trái lời hứa của A2 và trái chú thích trong code. Các phần khác mình đã chạy lại và khớp hồ sơ: bài thử 21/0, trên code gốc 11 đạt · 10 hỏng, đủ 14 đột biến đều BẮT. Theo LUAT §6.5, đây là lỗi nhẹ sau vòng soát cuối, nên chat sửa luôn ở vòng sửa 4.

LỖI TÌM ĐƯỢC:
- server/database.js:1485–1487 (`thamSoHopLe`) — NHẸ — khuôn K4 (cổng không kiểm CÙNG biểu thức với chỗ dùng X) + K1 (chú thích nói đã bịt mà chưa đo).
  - Nguyên nhân gốc: bản vá kiểm Date / ArrayBuffer bằng khe trong (`util.types.isDate`, `isArrayBuffer`). Còn libsql thì phân loại bằng `instanceof` rồi gọi `valueOf()`, một hàm người ta tự đè lên được: node_modules/@libsql/client/lib-cjs/sqlite3.js:309–313 (`value instanceof ArrayBuffer → Buffer.from`, `value instanceof Date → value.valueOf()`, còn lại → `return value` thẳng xuống tầng native, tức phần mã máy của libsql).
  - Hai phép kiểm khác nhau như vậy nên có vật qua cổng mà libsql vẫn nhận nguyên dạng.
  - Đo bằng tiến trình con, mỗi kiểu một tiến trình (scratchpad /tmp/claude-0/-home-user-pos-tuquyduong/f2546d4d-6d56-5a17-9312-e0009b3acfa7/scratchpad/do_v3.js). Vị từ lấy nguyên văn từ database.js HEAD, @libsql/client 0.4.3, kho file.
  - Qua cổng rồi SIGABRT, 7 kiểu:
    - Date có `valueOf` bị đè trả `{}`
    - lớp con của Date có `valueOf()` trả `[1]`
    - `Object.setPrototypeOf(new Date(), null)`
    - `Object.setPrototypeOf(new Date(), Object.prototype)`
    - Date tạo trong vm context khác
    - ArrayBuffer tạo trong vm context khác
    - `Object.setPrototypeOf(new ArrayBuffer(2), null)`
  - Không ca nào của bài thử phủ chỗ này: T1c chỉ có vật giả Uint8Array; K1b, K2 chỉ có Date và ArrayBuffer thật.
  - Cách sửa đã đo (scratchpad do_v3b.js): chuẩn hoá ngay trong sanitizeArgs, để thứ xuống libsql chỉ còn chuỗi · số · bigint · null · Uint8Array.
    - Date → `Date.prototype.getTime.call(v)`; ArrayBuffer → `new Uint8Array(v)`.
    - Kết quả: cả 7 kiểu trên ghi đúng (real 5.0 / blob X'0708'), không sập. Date và ArrayBuffer thật vẫn ghi y như hôm nay.
    - Uint8Array đổi khuôn mẫu sang Date.prototype / ArrayBuffer.prototype: libsql chỉ ném lỗi thường, cả trước lẫn sau khi sửa.
  - Cần thêm: ca T1d gồm 7 kiểu trên × ba đường query / run / giao dịch, tiến trình KHÔNG sập (ghi thành số / blob, hoặc THAM_SO_SQL_SAI). Và một đột biến bỏ bước chuẩn hoá → BẮT.
- server/database.js:1478–1481 (chú thích) — NHẸ — K1. Câu "Kiểm KIỂU THẬT bằng util.types … vật giả mượn khuôn mẫu / Proxy qua được instanceof mà vẫn làm sập" ngầm nói lỗ đã bịt. Thật ra chỉ bịt với Uint8Array; với Date / ArrayBuffer thì đo ở trên cho thấy chưa.

NGHI NGỜ:
- server/database.js:1470–1484: khối JSDoc của sanitizeArgs nay nằm trên `const { isDate… } = require('util').types`, không còn trên hàm. Thêm vào đó là `require` giữa file. Nit, không đổi hành vi.
- ke_hoach.md bị cũ ở vài chỗ:
  - :1 vẫn ghi "(CHỜ DUYỆT)".
  - :39 và :73 còn `ArrayBuffer.isView`.
  - §7 (:91) chỉ ghi vòng 1, không ghi vòng 2 đổi sang util.types.
  - Là hồ sơ kế hoạch, không phải khẳng định về HEAD; nhẹ.
- Lời duyệt cuối phiếu cho qua "Buffer / TypedArray / ArrayBuffer". Code nay chặn TypedArray khác Uint8Array. Đây là lệch có đo (SIGABRT) và đã ghi ở trang_thai.md:102. grep `server/` không thấy Float*/Int*/Uint16…/DataView được dùng, nên không chặn oan. Có điều chủ quán chưa xác nhận lại câu chữ.
- THAM_SO_SQL_SAI mang `status: 400` (database.js:1493), nhưng đa số route trả 500. Đã ghi Phát hiện từ vòng 1, không tính lỗi.

ĐÃ SOÁT THEO MỤC:
1. K3:
   - `node cong_cu/thu_BAOMATPOS2.js` trên HEAD: 21 đạt · 0 hỏng.
   - `dot_bien.py --goc`: 11 đạt · 10 hỏng, mã 1, gồm S1b, S2, S2b, S3, S4, T1, T1b, T1c, T2d, T2e (SIGABRT). Khớp bang_chung_do.txt.
   - Bài kiểm hành vi thật (tiến trình con, mã thoát + signal + code lỗi), không kiểm marker.
   - T1c đỏ thật khi đưa `instanceof` trở lại: VS-INSTANCEOF BẮT "✗ T1c".
   - Đủ 14 đột biến, chia hai lượt chạy có đối chứng (đều XANH 21/0): BẮT 14 · SỐNG 0 · HỎNG 0 · LẠC 0.
   - Lỗ còn lại: không ca Date / ArrayBuffer giả (lỗi ở trên).
2. K4:
   - sanitizeArgs gọi ở database.js:1604 (query, ngoài vòng thử lại), :1656 (run, trong try), :1710 (giao dịch, trước khi mở tx).
   - Lỗi ném ra không bị coi là lỗi mạng / kho bận: MA_MANG ở :1509, MA_BAN ở :1679, thayKetNoiNeuBan ở :1692 không thay kết nối.
   - INSERT pos_users chỉ có ở database.js:1042 và routes/users.js:76.
   - admin123 trong server/ chỉ còn ở database.js:1040 và :1045 (lời của lần gieo).
   - Phép kiểm util.types, đo qua đủ danh sách được dặn (Uint8Array trên SharedArrayBuffer, Buffer cắt, Uint8Array rỗng, Uint8Array và ArrayBuffer tách, ArrayBuffer cỡ 0, ArrayBuffer đổi cỡ được, Date hỏng, lớp con, Uint8Array vm, Proxy Date / ArrayBuffer…):
     - ghi được: Uint8Array trên SharedArrayBuffer (cả loại lớn dần được), Buffer cắt, Uint8Array rỗng, Uint8Array tách (ghi X''), ArrayBuffer cỡ 0, ArrayBuffer đổi cỡ được, lớp con của Date / ArrayBuffer / Uint8Array, Uint8Array vm, Uint8Array khuôn mẫu null
     - Date hỏng → ghi NULL (như trước)
     - ArrayBuffer tách → lỗi thường
     - Proxy Date / Proxy ArrayBuffer / Uint8ClampedArray → bị chặn
     - 7 kiểu Date / ArrayBuffer ở mục LỖI → SIGABRT
3. K5:
   - Kiểu thật vẫn đi qua có ca: K1, K1b, K2, K2b.
   - Khôi phục XLSX (khoiPhuc.js:14 `sheet_to_json` không cellDates; :70 `tx.run`) chỉ đưa vào chuỗi / số / boolean / null.
   - multer `req.file.buffer` (nd/duong.js:93) là Buffer → qua (K2b).
   - Không thấy luồng hợp lệ nào bị chặn oan. Uint8Array vm nay đã qua.
4. K1:
   - Số dòng HEAD trong trang_thai.md :32–35 và :169 khớp: 1038, 1039, 1485–1487, 1493, chú thích 1480–1481.
   - "gốc 9c28a58 :241" đúng (`git show 9c28a58:server/index.js` → dòng 241).
   - Các số 14/14, 21/0, 11·10 đều tái hiện được.
   - Sai: chú thích database.js:1480–1481 (lỗi ở trên) và các chỗ cũ trong ke_hoach.md.
5. Đường tiền: `git diff --stat 9c28a58^ HEAD -- server/routes server/utils client/` rỗng. sanitizeArgs chỉ đổi số phận của kiểu vốn đã làm sập; kiểu từng ghi được vẫn ghi được, trừ Uint8Array vm (nay mới qua).
6. P1: không sửa client/src/ nên không cần build dist.
7. Nghiệm thu: xem dòng dưới.
8. Đơn giản:
   - Bản vá khoảng 10 dòng, trong ngân sách.
   - Ba vòng lặp cùng một loại lỗi vì cổng đoán theo kiểu (danh sách cho qua), trong khi libsql phân loại bằng cách khác.
   - Đơn giản hơn: chuẩn hoá về đúng các kiểu libsql chuyển thẳng xuống native (chuỗi · số · bigint · null · Uint8Array), không cho Date / ArrayBuffer đi tiếp vào nhánh `instanceof` của libsql.

NGHIỆM THU:    6/7 mục có bằng chứng · mục thiếu: A2 (còn lỗ nhẹ Date / ArrayBuffer giả → SIGABRT)
- A1 — S1, S1b, S2, S3, S4, S5 xanh trên HEAD; S2–S4 đỏ trên gốc.
- A2 — T1, T1b, T1c, K1, K1b, K2, K2b. Còn lỗ 7 kiểu Date / ArrayBuffer (đo ở trên).
- A3 — gốc 10 hỏng; T2d, T2e từ SIGABRT thành sống; ghi được chuỗi / số / null / ảnh.
- A4 — đủ 4 đột biến phiếu yêu cầu (BV-BO-DIEU-KIEN-RONG, VS-SO-USERNAME, BV-BO-CHAN-OBJECT, VS-CHAN-CA-BUFFER) + 10 đột biến khác; 14/14 BẮT, có đối chứng.
- A5 — `--day-du` @02fa5390 PASS 160 · FAIL 0 có ghi (HEAD 41e57915 chỉ thêm hồ sơ). /soat-bao-mat và cong.js chay chưa tới — không tính thiếu.
- Thêm 1 (khởi động kho đã có người dùng → log không chứa admin123) — S2b xanh HEAD, đỏ gốc.
- Thêm 2 (đột biến đưa dòng in mật khẩu trở lại) — BV-IN-MAT-KHAU-KHOI-DONG BẮT "✗ S2b".

CHƯA SOÁT ĐƯỢC:
- Turso thật (HTTP/hrana với Date / ArrayBuffer giả, có thể chỉ ném lỗi thường).
- Dữ liệu production.
- `npm test` / `--day-du` / `cong.js chay` (không chạy, theo dặn).
- Không chạy lại bài thử cũ dựa vào admin / admin123 (BAOMATPOS1, DANGNHAP2, NDAPI1, P26c); vòng 1 đã chạy và xanh.

BÀI HỌC:
- KHOÁ: sanitizeArgs chỉ được trả cho libsql đúng các kiểu libsql chuyển THẲNG xuống native (chuỗi · số · bigint · null · Uint8Array). Date → `Date.prototype.getTime.call`, ArrayBuffer → `new Uint8Array`. Kèm ca Date / ArrayBuffer giả (vm, khuôn mẫu null, valueOf bị đè) và đột biến bỏ bước chuẩn hoá → BẮT.
- NGUYÊN TẮC (K4): cổng chặn phải kiểm CÙNG biểu thức mà chỗ dùng (ở đây là thư viện) dùng để phân loại. Đọc mã của chỗ dùng (sqlite3.js:286–320) trước khi viết danh sách cho qua. Ba vòng soát (isView → instanceof → util.types) đều là một lỗi: đoán hành vi thư viện thay vì đọc.
- NGUYÊN TẮC (K1): gặp phép kiểm kiểu, chưa đo đủ "mọi thứ nó cho qua" thì đừng viết "kiểm kiểu thật / đã bịt"; liệt kê đúng cái đã đo.
```

## Vòng sửa 4 (theo soát vòng 3 — LUAT_XAY_APP §6.5: lần soát cuối chỉ còn lỗi NHẸ, không tiền / điểm / ví / lộ thông tin)
| Lỗi soát nêu | Sửa | Ca + đột biến |
|---|---|---|
| Date / ArrayBuffer khuôn mẫu lạ · valueOf bị đè · tạo ở vm khác qua cổng util.types rồi xuống nhánh `instanceof` + `valueOf()` của libsql → SIGABRT (7 kiểu) | database.js:1492–1493 chuẩn hoá ngay trong sanitizeArgs: Date → `Date.prototype.getTime.call(v)` (hỏng → null như cũ), ArrayBuffer → `new Uint8Array(v)`; xuống libsql chỉ còn chuỗi · số · bigint · null · Uint8Array | T1d (7 kiểu × query / run / giao dịch; đỏ trên code vòng 2 @cd1a89f6: SIGABRT, 21 đạt · 1 hỏng; đỏ trên gốc) · BV-BO-CHUAN-HOA-NGAY, BV-BO-CHUAN-HOA-AB BẮT ✗ T1d · VS-NGAY-HONG-NEM BẮT ✗ K1b |
| chú thích database.js:1480–1481 nói đã bịt mà chưa đo (K1) | viết lại chú thích :1479–1482: nêu đúng hành vi libsql và đúng các kiểu được trả xuống | — |
| (nghi ngờ, nit) JSDoc nằm trên dòng `require` | `require` dời lên :1472, JSDoc nằm sát hàm :1473–1485 | — |
- Ghi nhận, không sửa: ke_hoach.md cũ (tiêu đề, `ArrayBuffer.isView`, §7) — sửa hồ sơ cùng lượt này. Lời duyệt "Buffer / TypedArray / ArrayBuffer": TypedArray khác
  Uint8Array (Float64Array, Int16Array…) và DataView làm sập libsql (đo, T1b) — nay bị chặn; grep `server/` không thấy chỗ nào dùng → không chặn oan.
- Đã chạy: thu_BAOMATPOS2 22 / 0 @9993309c · dot_bien.py 17 / 17 BẮT, đối chứng 22 / 0 @be2512ca · --goc 11 đạt · 11 hỏng, mã 1.
- Không gọi agent soát nữa (hết 3 vòng).

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật (bước 8b — /soat-bao-mat, agent general-purpose) — chép nguyên
Lỗ trước lọc: 0 · sau lọc: 0 (không có lỗ nào → không cần bước 3 lọc báo nhầm).
```
Soát bảo mật nhánh viec/BAO-MAT-POS-2: KHÔNG tìm thấy lỗ bảo mật nào đủ tin cậy (không có lỗ nào đạt ngưỡng ≥ 8/10).

Mình đã đọc: `git log 9c28a58^..HEAD` (27 commit), `git diff 9c28a58^ HEAD` phần mã chạy thật (server/database.js, server/index.js, kiem_tra_truoc_khi_giao.js), và các chỗ gọi sanitizeArgs: server/database.js:1604 (query), :1656 (run), :1710 (beginTransaction → chay).

Từng thay đổi:
1. seedDefaultData (server/database.js ~1037–1046): giờ chỉ gieo admin/admin123 khi pos_users rỗng. Trước đây cứ thiếu user tên 'admin' là gieo lại admin/admin123 với quyền owner. Ví dụ ai đó đổi tên hoặc xoá admin rồi máy chủ khởi động lại, thì tài khoản admin/admin123 sẽ tự quay lại. Đây là bản vá làm hệ thống an toàn hơn và không mở lỗ mới. Việc so sánh `count === 0` vẫn giống hệt bản cũ.
2. sanitizeArgs (server/database.js:1486–1496): giờ chỉ cho qua null, chuỗi, số, bigint và Uint8Array. Date đổi thành số mili-giây (ngày hỏng → null), ArrayBuffer đổi thành Uint8Array. Kiểu nào khác thì ném lỗi THAM_SO_SQL_SAI, kèm câu báo chung "Dữ liệu gửi lên không hợp lệ", không có chi tiết nội bộ. Lỗi này ném ra trước khi câu lệnh gửi xuống kho:
   - Ở query/run: lỗi lan lên route như mọi lỗi CSDL khác.
   - Trong giao dịch: `chay` là hàm async nên lỗi thành promise bị từ chối, nhánh catch của route vẫn gọi rollback như cũ.
   - Câu lệnh vẫn dùng tham số gắn sẵn (`args`), không ghép chuỗi SQL, nên không mở đường SQL injection.
3. server/index.js: bỏ dòng in "Default login: admin / admin123" lúc khởi động. Chỉ giảm lộ thông tin.
4. kiem_tra_truoc_khi_giao.js: chỉ thêm một dòng `chayBaiThat('cong_cu/thu_BAOMATPOS2.js')`. Đây là thêm phép kiểm, được luật cho phép.

Đã cân nhắc nhưng không báo:
- Dòng log ở database.js vẫn in "admin / admin123" khi gieo tài khoản đầu tiên. Đây là mật khẩu mặc định vốn viết sẵn trong code, chỉ in khi kho rỗng hoàn toàn. Nó không lộ bí mật thật của quán, và không phải lỗi mới do nhánh này thêm.
- Các file trong cong_cu/ và viec/BAO-MAT-POS-2/: chỉ là bài thử và hồ sơ, nằm ngoài phạm vi soát theo luật loại trừ.

CHƯA KIỂM:
- Mình không chạy bài thử nào (chỉ đọc, theo đúng yêu cầu).
- Mình chưa rà từng route xem có route nào đọc `err.status` để trả 400 hay không. Việc này không ảnh hưởng bảo mật: route nào trả 500 thì cũng chỉ kèm lời báo chung.
```

SOÁT BẢO MẬT: ĐẠT

## Câu hỏi
(chưa có)

## Báo cáo 7 mục (bước 10)
```
VIỆC:        BAO-MAT-POS-2 — bịt hai lỗ: tự tạo lại admin/admin123 khi khởi động · tham số SQL kiểu lạ làm sập máy chủ
ĐÃ SỬA:      server/database.js:1037–1046 — đếm CẢ bảng pos_users, chỉ gieo admin/admin123 khi bảng RỖNG; log "đổi mật khẩu ngay"
             server/database.js:1472, 1486–1496 — sanitizeArgs chỉ trả xuống libsql chuỗi · số · bigint · null · Uint8Array (util.types);
               Date → số mili-giây (hỏng → null như cũ), ArrayBuffer → Uint8Array; kiểu khác → ném THAM_SO_SQL_SAI (status 400) trước khi tới libsql
             server/index.js (gốc 9c28a58 :241–242) — bỏ dòng in "Default login: admin / admin123" + một dòng trống
             cong_cu/thu_BAOMATPOS2.js (mới, 22 ca) · cong_cu/thu_NDAPI1.js (BO_KHO3A thêm khối 2 dòng index.js đã duyệt bỏ) · kiem_tra_truoc_khi_giao.js (nối bài)
BÀI THỬ:     thu_BAOMATPOS2 trên gốc 9c28a58 → ĐỎ 11 đạt · 11 hỏng (S1b S2 S2b S3 S4 T1 T1b T1c T1d T2d T2e; T1* và T2d/e là SIGABRT); sau vá → XANH 22/0.
             thu_NDAPI1 bản mới trên index.js gốc → ĐỎ A2 (89/1); sau vá 90/0. Đột biến: 17/17 BẮT, đối chứng 22/0 (@be2512ca).
             npm test -- --day-du @5d80aaf8: PASS 160 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 GET ghi — có từ trước).
ĐÃ RÀ K4:    grep "sanitizeArgs(" server/database.js → 3 chỗ gọi (:1604 query, :1656 run, :1710 giao dịch) — cả 3 đi qua chặn;
             grep "INSERT INTO pos_users" server/ → 2 chỗ (database.js:1042 gieo, routes/users.js:76 tạo người dùng có quyền) — chỉ chỗ gieo là tự động;
             grep "admin123" server/ → database.js:1040 (mật khẩu gieo), :1045 (log lúc gieo, chỉ khi kho rỗng); index.js hết.
NGHIỆM THU:  A1 — S1, S1b (kho rỗng → đúng 1 tài khoản), S2, S2b, S3, S4 (đã có người dùng → không thêm), S5 (admin còn nguyên → băm không đổi). ĐẠT.
             A2 — T1 (object/{}/[]/[1]/hàm/Symbol), T1b (TypedArray khác/DataView), T1c (vật giả/Proxy), T1d (Date/ArrayBuffer lạ) × query/run/giao dịch
                  → không sập; K1, K1b, K2, K2b giữ chuỗi/số/null/bigint/Date/Buffer/Uint8Array/ArrayBuffer/ảnh. Bigint ngoài int64: đo → RangeError thường,
                  không sập (scratchpad do_bigint.js). ĐẠT.
             A3 — thu_BAOMATPOS2 đỏ trên gốc (11 hỏng); T2d/T2e route thật POST /api/pos/registrations từ SIGABRT → sống, lỗi chung, yêu cầu sau 200;
                  T2a–c route công khai. ĐẠT.
             A4 — BV-BO-DIEU-KIEN-RONG · VS-SO-USERNAME · BV-BO-CHAN-OBJECT · VS-CHAN-CA-BUFFER + 13 đột biến khác; 17/17 BẮT. ĐẠT.
             A5 — npm test / --day-du 160/0 · /ra-soat 3 vòng + vòng sửa 4 (SOÁT LẦN CUỐI: chat soát thay) · /soat-bao-mat ĐẠT · cong.js chay: ghi dưới.
             Thêm (lời duyệt 03.12) — S2b log khởi động không chứa admin123; BV-IN-MAT-KHAU-KHOI-DONG BẮT. ĐẠT.
CHƯA KIỂM:   Turso thật (HTTP / hrana) với kiểu lạ — chỉ đo trên kho file; chặn nằm TRƯỚC libsql nên đường Turso cũng bị chặn, nhưng chưa chạy thật.
             Dữ liệu production: chưa xem quầy thật có bao nhiêu người dùng (kho đã có người dùng → không thêm gì theo S2–S5).
             Máy mới tinh / khôi phục vào kho TRỐNG vẫn tạo admin / admin123 (theo duyệt) — phải đổi mật khẩu ngay.
             THAM_SO_SQL_SAI mang status 400 nhưng đa số route trả 500 lời chung (Cấm sửa route) — đã ghi Phát hiện.
             Không thử tay (không giao diện). Vòng sửa 4 không có agent soát lại (hết 3 vòng — chat soát thay).
GIT:         (xem câu trả lời cuối phiên — git log --oneline -2 sau commit hồ sơ)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 2 · BỎ 4 — chi tiết ở ## Bài học
```

## Bài học
KHOÁ
1. (đã làm, trong Phạm vi) Cổng kiểu tham số SQL phải khớp đúng cách libsql phân loại: T1d (Date / ArrayBuffer khuôn mẫu lạ · vm · valueOf đè) đỏ trên code
   vòng 2 + BV-BO-CHUAN-HOA-NGAY / -AB BẮT. Lý do: ba vòng soát cùng một lỗi — giờ đột biến nào đưa lỗ cũ về đều bị bắt.
2. (đề xuất, ngoài Phạm vi — kiem_tra_truoc_khi_giao.js chỉ được THÊM phép) Bộ kiểm giữ khoá chạy một lượt (file khoá trong data/): lượt thứ hai cùng lúc
   thoát ngay với câu rõ ràng. Ca đỏ: chạy hai `npm test` song song hôm nay → thu_gia_lap đỏ oan (data/pos_thu.db bị lượt kia ghi, xem Phát hiện).
NGUYÊN TẮC (đề xuất cho KHUON_LOI.md — ngoài Phạm vi)
1. K4 · Cổng chặn trước một THƯ VIỆN phải kiểm cùng cách thư viện phân loại — đọc mã chỗ dùng trước khi viết danh sách cho qua; tốt hơn: chuẩn hoá về đúng các
   kiểu thư viện chuyển thẳng (BAO-MAT-POS-2: isView → instanceof → util.types, 3 vòng soát cùng một lỗi vì libsql valueToSql dùng instanceof + valueOf).
2. K1 · Dòng đã XOÁ trích theo số dòng bản gốc, ghi "gốc <sha> :<n>" (BAO-MAT-POS-2 ghi "index.js:240", gốc thật :241).
BỎ
1. Commit bỏ dòng index.js mà chưa chạy npm test (thu_NDAPI1 A2 đỏ tới commit sau) — K6 đã dặn tự chạy npm test trước commit; lỗi của mình, không cần luật mới.
2. Đoán libsql ghi số thành INTEGER (thật là REAL) — K1 "đoán phải đo" đã có.
3. Chú thích bài thử trỏ số dòng cứng (sqlite3.js:309–313) — bộ kiểm đã bắt (CẢNH BÁO 2), sửa trong lượt.
4. Người gác chặn: chạy file nhắc tên biến bí mật trước khi commit · cd ra ngoài kho · lệnh script ghép — luật đúng, mình lỡ tay; viết lại lệnh là qua.

## Cổng (bước 11.4)
- Lần 1 @d62f9d31: ✗ [A16] bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_BAOMATPOS2.js: <N>" · ✗ [A16] … "SỐ CA cong_cu/thu_NDAPI1.js: <N>" — dòng ghi thiếu
  tiền tố cong_cu/; sửa @63bc4457 (chỉ hồ sơ).
- Lần 2 @63bc4457, cây sạch: `node tu_chay/cong.js chay . 9c28a58^ HEAD viec/BAO-MAT-POS-2`
✓ CỔNG CHẠY ĐẠT
HEAD ĐÃ KIỂM: 63bc4457

## Chat bàn 45 soát lần cuối (03.12.2026)
- Ghép origin/main 9d1e38ef (sau #136 BUOC-KHOA-1, #137 MAN-KHACH-MENU-1) — dựng lại client/dist.
- cong_cu/thu_BAOMATPOS2.js 22 đạt · 0 hỏng (khớp SỐ CA 22)
- cong_cu/thu_NDAPI1.js 82 đạt · 8 hỏng — 8 ca ảnh 500 KB đỏ Y HỆT trên main 9d1e38ef (máy cát thiếu gói ảnh/xlsx bản cdn — môi trường, không phải mã); cổng PR chạy đủ.
- `node kiem_tra_truoc_khi_giao.js --day-du`: PASS 162 · FAIL 1 · CẢNH BÁO 1 — FAIL duy nhất là thu_NDAPI1 (môi trường máy cát như trên).
- Đọc lại báo cáo 7 mục, soát vòng 1–3 + vòng sửa 4 (chat soát thay), soát bảo mật 0 lỗ, cổng chạy ĐẠT của máy: khớp.
HEAD ĐÃ KIỂM: 6ca72b9d
