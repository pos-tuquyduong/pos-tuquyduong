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
  THAM_SO_SQL_SAI (status 400); server/index.js:240 bỏ dòng `Default login: admin / admin123` (+ một dòng trống).

## Chỗ vá → đột biến (`viec/BAO-MAT-POS-2/dot_bien.py`)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| database.js:1039 điều kiện bảng rỗng | BV-BO-DIEU-KIEN-RONG | S2 |
| database.js:1038 đếm cả bảng | VS-SO-USERNAME · VS-DEM-THEO-OWNER | S2 · S4 |
| index.js:240 bỏ in mật khẩu | BV-IN-MAT-KHAU-KHOI-DONG | S2b |
| database.js:1491 ném lỗi kiểu lạ | BV-BO-CHAN-OBJECT · VS-CHI-CHAN-MANG · VS-NEM-KHONG-CODE | T1 |
| database.js:1484–1485 danh sách kiểu hợp lệ | VS-CHAN-CA-BUFFER · VS-CHAN-CA-ARRAYBUFFER · VS-CHAN-CA-DATE · VS-CHAN-CA-BIGINT · VS-CHAN-CA-NULL | K2 · K2 · K1b · K1 · K1 |
| database.js:1485 chỉ `instanceof Uint8Array` (vòng sửa 1) | VS-NOI-ISVIEW | T1b |

Chạy `python3 viec/BAO-MAT-POS-2/dot_bien.py` (sau vòng sửa 1, @19e0282d): ĐỐI CHỨNG XANH 20 đạt · 0 hỏng · TỔNG 13 đột biến · BẮT 13 · SỐNG 0 · HỎNG 0 · LẠC 0.
(Vòng 0 @cbad9f2a: 12 đột biến, BẮT 12.)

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

## Câu hỏi
(chưa có)
