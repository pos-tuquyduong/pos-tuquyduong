# BAO-MAT-POS-2 — kế hoạch (ĐÃ DUYỆT 03.12, phiếu @694cb27d)

## 0. Đã đọc trong lượt này
- `server/database.js:38` initDatabase gọi `seedDefaultData()` MỖI lần khởi động.
- `server/database.js:1037–1046`: `SELECT COUNT(*) … WHERE username = 'admin'` = 0 → INSERT admin / bcrypt('admin123') / owner / is_active 1.
- `server/database.js:1481–1488` sanitizeArgs: chỉ đổi undefined → null, boolean → 0/1; còn lại đi thẳng xuống libsql.
  Gọi ở `:1596` (query — nằm NGOÀI vòng thử lại), `:1648` (run), `:1702` (giao dịch chay). `db.execute` trực tiếp còn lại trong database.js
  (`:899–929`, `:1025`, `:1323`, `:1402`, `:1448`) chỉ là câu tạo bảng / gieo với tham số cố định — không nhận dữ liệu người dùng.
  Ngoài database.js không file nào gọi `.execute(` / `getDb()` (grep `server/`).
- Đo thật trên @libsql/client đang cài, kho file (scratchpad `kieu.js`, mỗi kiểu một tiến trình con):

  | Tham số | Kết quả hôm nay |
  |---|---|
  | `{a:1}` · `{}` · `[]` · `[1]` · hàm · Symbol | **SIGABRT — sập cả tiến trình** |
  | `new Date()` | ghi được (thành số REAL) |
  | Buffer · Uint8Array · ArrayBuffer | ghi được (BLOB) |
  | bigint 5n | ghi được; 2n**70n → ném lỗi thường, KHÔNG sập |
  | NaN · Infinity | ném lỗi thường, KHÔNG sập |
- Express 5 (`package.json:24`) bắt lời hứa bị từ chối của route async → lỗi ném từ sanitizeArgs tới tay route / bộ bắt lỗi, không sập.
- Tài khoản admin / admin123 trên kho RỖNG được 4 bài thử dựa vào: `thu_BAOMATPOS1.js:71,262`, `thu_DANGNHAP2.js:150,289`, `thu_NDAPI1.js`,
  `thu_P26c.js` (grep `admin123` cong_cu/).

## 1. Phần A1 — gieo tài khoản đầu

| | Phương án A (chọn) | Phương án B |
|---|---|---|
| Cách | Đổi điều kiện: `SELECT COUNT(*) FROM pos_users` (cả bảng) = 0 mới gieo; giữ admin / admin123 cho máy mới tinh | Bảng rỗng → mật khẩu ngẫu nhiên, in log một lần |
| File / dòng | database.js, ~2 dòng đổi + 1 dòng chú thích | database.js ~6 dòng + sửa 4 bài thử cũ đang đăng nhập admin123 |
| Rủi ro | Máy mới tinh / khôi phục vào kho TRỐNG vẫn có admin123 (như hôm nay) | Mật khẩu nằm trong log Render (ai xem được log là có quyền chủ quán); 4 bài thử cũ đổi → ngoài ngân sách; quên chép log = khoá ngoài |

**Chọn A** — ít dòng nhất, không đổi bài cũ; lỗ thật (kho ĐÃ có người dùng bị tạo lại chủ quán) bịt hẳn. Kho rỗng nghĩa là chưa có ai để mất quyền;
rủi ro còn lại (máy mới / khôi phục vào kho trống) ghi trong CHƯA KIỂM + Phát hiện (đổi mật khẩu ngay sau khi dựng). Lời log đổi thành
"đã tạo tài khoản đầu tiên — đổi mật khẩu ngay". Dòng `server/index.js:241` in `admin / admin123` mỗi lần khởi động: ngoài Phạm vi → Phát hiện.

## 2. Phần A2 — chặn kiểu tham số SQL

| | Phương án A (chọn) | Phương án B |
|---|---|---|
| Cách | Trong `sanitizeArgs.map`: giữ null/undefined/boolean như cũ; cho qua string · number · bigint · Date · Buffer/TypedArray (`ArrayBuffer.isView`) · ArrayBuffer [bản kế hoạch — sau 3 vòng soát: chỉ Uint8Array/Buffer qua theo `util.types`, Date → số mili-giây, ArrayBuffer → Uint8Array, xem §7]; còn lại (object thường, mảng, hàm, symbol) → ném `Error('Dữ liệu gửi lên không hợp lệ')` có `code: 'THAM_SO_SQL_SAI'`, `status: 400` | Bọc ở từng route nhận body (kiểm `typeof`) |
| File / dòng | database.js ~8 dòng | hàng chục route — ngoài Phạm vi (Cấm sửa route) |
| Rủi ro | Ném ở `query` trước `try` → lời hứa bị từ chối, route bắt như lỗi thường (500 + lời chung / route `err.message` chỉ lộ đúng câu của mình — không lộ nội bộ). Không có tên cột / giá trị trong lời lỗi | Sót route = sập |

**Chọn A** — MỘT chỗ chặn, cả ba đường gọi (query / run / giao dịch) đi qua nó. `sanitizeArgs` nhận tham số không phải mảng (đối số đặt tên của libsql)
hiện trả nguyên; grep `server/` không thấy ai gọi kiểu đó (agent soát kế hoạch xác nhận) → KHÔNG thêm nhánh (giữ ít dòng), ghi lại trong ĐÃ RÀ K4.
NaN / Infinity / bigint quá lớn: libsql đã ném lỗi thường, không sập → không đổi (giữ ít dòng).
`code` mới `THAM_SO_SQL_SAI` (luật mã lỗi dùng chung). Không đổi route nào: route bắt `catch` trả 500 lời chung như mọi lỗi CSDL khác.

## 3. Ca thử — `cong_cu/thu_BAOMATPOS2.js` (ánh xạ Nghiệm thu)

Kho thử riêng trong thư mục tạm (cùng khuôn thu_BAOMATPOS1.js:58 `initDatabase`). Phần làm sập chạy trong TIẾN TRÌNH CON (như A3.12 của BAO-MAT-POS-1),
cha kiểm mã thoát + signal + kết quả.

| Ca | Nghiệm thu | Nội dung | Đỏ trên gốc vì |
|---|---|---|---|
| S1 | A1 | kho rỗng → initDatabase → đúng 1 dòng pos_users, owner, đăng nhập admin/admin123 được (K5 máy mới) | (xanh trên gốc — ca giữ hành vi) |
| S2 | A1 | có chủ quán khác `chu2`, XOÁ admin → gọi lại `initDatabase()` (seedDefaultData không export — database.js:1735–1745; khởi động lại = initDatabase) → không có dòng `admin`, tổng số dòng không đổi | gốc tạo lại admin |
| S3 | A1 | ĐỔI TÊN admin → `chuquan` → khởi động lại → không thêm dòng | gốc tạo lại admin |
| S4 | A1 | chỉ còn nhân viên (staff) không có owner → khởi động lại → không thêm owner (đếm CẢ bảng, không theo vai trò) | gốc tạo lại |
| S5 | A1 | admin còn nguyên → khởi động lại → không đổi băm mật khẩu, không thêm dòng (K5 quầy hiện tại) | (xanh — giữ hành vi) |
| T1 | A2 | trực tiếp: `query/run/tx.run` với `{}` · `[]` · `{a:1}` · hàm · Symbol → từ chối với `code THAM_SO_SQL_SAI`, tiến trình sống (con) | gốc SIGABRT |
| T2 | A2/A3 | tiến trình con chạy app thật: gửi `{}` / `[]` / `{a:1}` vào ≥ 2 route thật (một route quầy nhận body/`req.query` thẳng vào SQL, một route `/api/kh` công khai — dò trên gốc ở bước 4 để chọn route THỰC SỰ sập; ứng viên `POST /api/kh/dang-nhap/xac-minh` trường `ten`, `GET` quầy có `?phone[a]=1`) → trả lỗi (≥ 400, không chữ nội bộ: không "libsql"/"SQLITE"/câu SQL), request kế tiếp 200, con thoát 0 | gốc SIGABRT |
| K1 | A2 K5 | chuỗi · số · số âm · 0 · null · undefined→null · true/false→1/0 · bigint · Date ghi + đọc lại như cũ | (xanh — phải KHÔNG bị chặn) |
| K2 | A2 K5 | Buffer · Uint8Array · ArrayBuffer ghi BLOB được; ảnh thật qua `server/nd/duLieu.js:98` (Buffer) lưu + đọc lại đúng byte | (xanh) |

Ca "phải KHÔNG bị chặn" (K5): S1, S5, K1, K2. Không đụng tiền → không có ca hai người cùng bấm (phiếu không đụng đường tiền; seed chạy một lần
lúc khởi động, một tiến trình).

## 4. Đột biến (`viec/BAO-MAT-POS-2/dot_bien.py`) — A4
- `BV-BO-DIEU-KIEN-RONG` — bỏ điều kiện "bảng rỗng" (gieo khi chưa có tên admin, không nhìn bảng) → S2/S3 BẮT.
- `VS-SO-USERNAME` — trả về so username (`WHERE username = 'admin'`) thay vì đếm cả bảng → S2/S3 BẮT.
- `VS-DEM-THEO-OWNER` — đếm `WHERE role = 'owner'` thay vì cả bảng → S4 BẮT.
- `BV-BO-CHAN-OBJECT` — gỡ dòng ném → T1/T2 BẮT.
- `VS-CHAN-CA-BUFFER` — bỏ vế cho Buffer qua (nay `isUint8Array`) → K2 BẮT. (Danh sách đột biến hiện hành: `dot_bien.py --liet-ke`, 17.)
- `VS-CHAN-CA-DATE` — bỏ vế Date → K1 BẮT.
- `VS-CHI-CHAN-MANG` — chỉ chặn mảng, cho object qua → T1 BẮT.
Mỗi đột biến một dòng tên nguyên chuỗi, có đối chứng (bản chưa đột biến xanh).

## 5. Đường song song (K4) đã rà
- Ba chỗ gọi sanitizeArgs (`:1596`, `:1648`, `:1702`) — chặn trong hàm chung phủ cả ba; T1 thử từng đường (query / run / tx).
- `db.execute` trực tiếp trong database.js — tham số cố định, không dữ liệu người dùng.
- Gieo tài khoản khác: grep `INSERT INTO pos_users` → chỉ `database.js:1042` (seed) và `routes/users.js:76` (route có quyền) — không đường seed thứ hai.
- Khôi phục sao lưu (`backup.js`) không gọi seed.

## 6. Kiểm & ngân sách
- Code: ~12 dòng database.js (≤ 30). Thử: ~220 dòng. `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `node tu_chay/cong.js chay`.
- CHƯA KIỂM dự kiến: Turso thật (HTTP/hrana có thể ném lỗi thường thay vì sập — sau vá không tới libsql nữa nên không đổi kết quả); dữ liệu production
  (tài khoản admin còn / đã đổi mật khẩu chưa); máy mới / khôi phục vào kho trống vẫn có admin123 cho tới khi đổi.

## 7. Soát kế hoạch (agent phụ chỉ đọc, 4 câu)
- Ngoài Phạm vi / Cấm: không. · Ngắn hơn: bỏ nhánh đối số đặt tên (không ai gọi) → đã bỏ khỏi kế hoạch trước khi viết (ca và đột biến cho nhánh đó không còn).
- Soát vòng 1 (sau vá): vế `ArrayBuffer.isView` cho cả TypedArray khác Uint8Array / DataView qua — libsql SIGABRT → đổi thành `instanceof Uint8Array`,
  ca T1b + đột biến VS-NOI-ISVIEW.
- Soát vòng 2: `instanceof` cho vật giả khuôn mẫu / Proxy Uint8Array qua → đổi sang `util.types.isUint8Array / isDate / isArrayBuffer`, ca T1c + VS-INSTANCEOF.
- Soát vòng 3: Date / ArrayBuffer lạ (khuôn mẫu null, vm, valueOf bị đè) vẫn xuống nhánh `instanceof` + `valueOf()` của libsql → chuẩn hoá ngay trong
  sanitizeArgs (Date → `Date.prototype.getTime.call`, ArrayBuffer → `new Uint8Array`), ca T1d + BV-BO-CHUAN-HOA-NGAY / -AB, VS-NGAY-HONG-NEM (vòng sửa 4).
- Ca thiếu: S2 phải đi qua `initDatabase()` (seed không export) → ĐÃ GHI. T2 nhận mã ≥ 400 (route có catch riêng trả 500, bộ bắt mặc định 400) → đã ghi "≥ 400".
- Đường song song: không sót (`db.execute` trực tiếp chỉ tham số cố định; `getDb` chỉ bài thử dùng; tạo pos_users chỉ seed + users.js:76;
  mảng / object ở routes đều `JSON.stringify` trước khi ghi — packages.js:67,112; thanh-toan.js:37,201; registrations.js:227; tiers.js:118).
