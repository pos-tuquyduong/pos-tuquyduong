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

## Chỗ vá → đột biến (`viec/BAO-MAT-POS-2/dot_bien.py`) — số dòng HEAD sau vòng sửa 2
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| database.js:1039 điều kiện bảng rỗng | BV-BO-DIEU-KIEN-RONG | S2 |
| database.js:1038 đếm cả bảng | VS-SO-USERNAME · VS-DEM-THEO-OWNER | S2 · S4 |
| index.js (gốc :241–242) bỏ in mật khẩu | BV-IN-MAT-KHAU-KHOI-DONG | S2b |
| database.js:1493 ném lỗi kiểu lạ | BV-BO-CHAN-OBJECT · VS-CHI-CHAN-MANG · VS-NEM-KHONG-CODE | T1 |
| database.js:1486–1487 danh sách kiểu hợp lệ | VS-CHAN-CA-BUFFER · VS-CHAN-CA-ARRAYBUFFER · VS-CHAN-CA-DATE · VS-CHAN-CA-BIGINT · VS-CHAN-CA-NULL | K2 · K2 · K1b · K1 · K1 |
| database.js:1487 `isUint8Array` chứ không `ArrayBuffer.isView` (vòng sửa 1) | VS-NOI-ISVIEW | T1b |
| database.js:1485–1487 `util.types` chứ không `instanceof` (vòng sửa 2) | VS-INSTANCEOF | T1c |

Chạy `python3 viec/BAO-MAT-POS-2/dot_bien.py` (sau vòng sửa 2, @b40c0af7): ĐỐI CHỨNG XANH 21 đạt · 0 hỏng · TỔNG 14 đột biến · BẮT 14 · SỐNG 0 · HỎNG 0 · LẠC 0.
(Vòng 0 @cbad9f2a: 12 đột biến, BẮT 12. Vòng 1 @19e0282d: 13, BẮT 13.)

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

## Câu hỏi
(chưa có)
