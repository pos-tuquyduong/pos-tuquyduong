# HAN-CHO-1 — Kế hoạch (CHỜ DUYỆT)

Đọc ở HEAD `2c01789`. Mọi số dòng dưới đây đọc trong lượt này; sẽ grep lại trước khi sửa (CLAUDE.md §8).

## 0. Nói gọn cho chủ quán

Lỗi 05.12 có hai gốc: (1) máy chủ hỏi kho Turso mà **không đặt giờ chờ tối đa** — kho không trả lời thì máy chủ chờ mãi; (2) quầy hỏi máy
chủ cũng **không đặt giờ chờ** (trừ Đối soát), nên màn quay mãi. Kế hoạch: đặt giờ chờ mặc định ở **đúng hai cửa duy nhất** (một cửa phía máy
chủ → kho, một cửa phía quầy → máy chủ), để không lời gọi nào lọt ra ngoài; thêm phép kiểm để sau này ai viết lời gọi mới mà né hai cửa đó
thì bị chặn commit. Có 4 câu cần bạn quyết ở mục 9 — đề xuất của mình ghi sẵn, bạn chỉ cần xác nhận.

**Chưa ghép LOGO-CHO-1:** phiếu dặn "chạy SAU khi LOGO-CHO-1 gộp (ghép main trước khi bắt đầu sửa)". Lịch sử nhánh này (HEAD `2c01789`, cha
`493e22a` = PR #149) không có commit LOGO-CHO-1; máy không được fetch `main` hay `merge` (người gác GIT-KEO / GIT-LENH). → Q4.

## 1. Kiểm kê — mọi chỗ gọi

### 1a. Máy chủ → kho (`server/database.js`)
| Lối | Dòng | Có hạn hôm nay? |
|---|---|---|
| `query()` | 1604–1633 | chỉ khi truyền `han` (Đối soát `utils/doiSoat.js:74-82`, 15 s/câu, 50 s/lượt) |
| `queryOne()` → `query()` | 1639–1642 | không |
| `run()` | 1653–1673 | không |
| `beginTransaction()` → `db.transaction("write")`, `tx.execute`, `tx.commit`, `tx.rollback` | 1708–1742 | không |
| `db.execute` trần lúc khởi động (`createTables`, `seedDefaultData`, khối BEGIN/COMMIT 908–930, 1324, 1403, 1449) | 129 chỗ `await db.execute(` | không |
| nâng cấp dữ liệu `nang_cap/chay` nhận `{ beginTransaction, query }` | 41 | không |

Ngoài `database.js` **không** file nào gọi `getDb()` / `.execute(` / `.batch(` / `db.transaction(` (grep `server/` lượt này: 0 chỗ).
Kho dùng `@libsql/client` 0.4.3 + `@libsql/hrana-client` 0.5.6: `execute` không nhận tín hiệu huỷ, NHƯNG `createClient` nhận `fetch` riêng
(`@libsql/client/lib-cjs/http.js:55` → `hrana-client/lib-cjs/http/client.js:47` `customFetch ?? fetch`) — dùng ở mục 2 tầng 2 để HUỶ THẬT yêu
cầu HTTP treo (chú thích `database.js:1588-1589` "chỉ thôi chờ" sẽ sửa cùng dòng vá — K1).

### 1b. Quầy → máy chủ
- `client/src/utils/api.js`: MỘT chỗ gọi `fetch` là `goiFetch` (dòng 92–98). `request()` có hạn chỉ khi truyền `han` (188–197); `upload()`
  (240–254) và `download()` (269–295) không hạn; `layByte()` có `HAN_TAI_BYTE_MS` 10 s. Lời gọi đang truyền `han`: chỉ `DoiSoat.jsx:39`.
- `fetch(` trần ngoài api.js: **19 chỗ** (= `NGUONG_FETCH` 19, `kiem_tra_truoc_khi_giao.js:223`):
  - `components/InvoicePrint.jsx` 323 (số hoá đơn), 347 (ghi nhật ký in)
  - `utils/logoCache.js` 33
  - `pages/Orders.jsx` 104, 141, 298, 368, 386
  - `pages/InvoiceSettings.jsx` 336, 353, 374 (tải logo lên), 386 (xoá logo)
  - `pages/Customers.jsx` 269
  - `pages/Settings.jsx` 167, 188 (`pkgApi`), 665 (sao lưu toàn bộ), 690 (sao lưu một bảng), 725 (xem trước khôi phục), 754 (khôi phục)

## 2. A1 — hạn chờ máy chủ → kho

**Phương án A (chọn): bọc client ở gốc.** Một hàm `bocHan(client)` bọc đối tượng `createClient(...)` ở ĐÚNG hai chỗ tạo client
(`initDatabase` dòng 31, `thayKetNoiNeuBan` dòng 1696): `execute` / `transaction` / giao dịch trả về (`execute`, `commit`, `rollback`) đều đi qua
`coHan` có sẵn (1591). 129 câu khởi động tự có hạn mà **không sửa dòng nào** của `createTables`. ~40 dòng.
**Phương án B:** đổi 129 chỗ `db.execute(` thành một hàm có hạn. Diff lớn (129 dòng), cùng kết quả → loại.
**Phương án C (chỉ tầng 2, fetch riêng):** ngắn nhất nhưng không phân biệt đọc / ghi, không chạy trên kho file, lỗi `AbortError` không qua
`laLoiMang` (1514) → không đủ một mình; dùng BỔ SUNG cho A.

Hằng số có tên, một chỗ, xuất ra để bài thử rút ngắn (khuôn `HAN` của `doiSoat.js:71`):
```
HAN_KHO = { DOC_MS: 10000, DOC_TONG_MS: 18000, GHI_MS: 15000, KHOI_DONG_MS: 120000, HTTP_THEM_MS: 5000 }
```
- **Câu đọc ngoài giao dịch** (`query`/`queryOne`, `laCauDoc` đúng): mặc định `han = { ms: DOC_MS, het: bắt đầu + DOC_TONG_MS }` — dùng NGUYÊN cơ
  chế `han` của DOISOAT-NHANH (mỗi lần gửi ≤ 10 s, đọc lại theo `CHO_DOC_MS`, cả lượt ≤ 18 s). Hết → **503 `KHO_QUA_HAN`**, lời "Kho dữ liệu trả
  lời quá lâu — thử lại sau". 18 s < hạn quầy 20 s → với MỘT câu đọc treo, máy chủ trả lời trước khi quầy bỏ cuộc. Route có nhiều câu chậm (chưa treo) hoặc đọc + ghi
  15 s có thể quá 20 s → quầy báo `QUA_HAN` (không tự gửi lại) trong khi máy chủ có thể vẫn ghi xong. **Sửa ở vòng soát 2 (soát lần 2 bắt K1):**
  bản đầu khẳng định "không ghi hai lần" — sai: quầy tự không gửi lại, nhưng lời hiện là "thử lại sau" → NHÂN VIÊN bấm lại (nạp ví không mã chống trùng).
  Chủ quán chọn A (06.12): lời gọi không phải GET quá hạn → "Máy chủ trả lời quá lâu — chưa biết đã ghi chưa, xem lại (số dư / lịch sử) trước khi
  bấm lại" (`api.js` `LOI_QUA_HAN.ghi`, ca QG0–QG2); mã chống trùng = việc CHONG-TRUNG-1. Lời gọi truyền `han` riêng (Đối soát) giữ
  nguyên hành vi — ca hồi quy `thu_DOISOATNHANH.js` phải còn xanh.
- **Câu ghi** (`run`, câu không phải đọc qua `query`): mỗi câu ≤ 15 s; quá hạn → KHÔNG gửi lại, đổi thành đúng lỗi mất mạng câu ghi hôm nay
  (`loiKho(err,'ghi')` dòng 1537: 503 `KHO_MAT_KET_NOI`, lời "chưa biết đã ghi chưa, xem lại trước khi bấm lại"), dòng log
  `[KET-NOI] ghi … KHO_QUA_HAN — khong thu lai`. Phải sửa rõ nhánh `query()` dòng 1626 (`throw quaHan ? err : loiKho(…)`): hôm nay câu GHI
  qua `query` quá hạn ném nguyên `KHO_QUA_HAN` — sửa: câu ghi → `loiKho(err,'ghi')`. (`PRAGMA` qua `query`, vd `utils/khoiPhuc.js:47`, bị
  `laCauDoc` xếp là ghi → không đọc lại, hạn 15 s — vô hại.) Và `[CHAM]` của yêu cầu tự in (`doYeuCau` 1568 đo bằng `res.on('close')`).
- **Giao dịch** (`beginTransaction`): mỗi câu / `commit` ≤ 15 s. Quá hạn → **`tx.close()` ngay** rồi ném lỗi ghi như trên. Lý do đóng ngay
  (đọc `hrana-client/lib-cjs/http/stream.js:133-174`): luồng HTTP của giao dịch chạy NỐI TIẾP — `rollback` xếp hàng SAU câu đang treo nên
  `rollback()` hôm nay (1740, `await tx.rollback()`) sẽ treo theo và route **không bao giờ trả lời**. `close()` báo lỗi mọi việc đang xếp
  hàng ngay (route trả lời được). NHƯNG lệnh "close" chỉ được XẾP HÀNG: `#flushQueue` thoát sớm khi `#flushing` (stream.js:186-188) nên lệnh
đóng chỉ đi khi yêu cầu HTTP treo trả về → khoá ghi trên Turso còn giữ tới khi Turso tự hết hạn luồng. Vì vậy thêm **tầng 2**: client tạo với
`fetch` riêng có `AbortSignal` hạn `HAN_KHO.HTTP_MS` (= hạn lớn nhất của giai đoạn + 5 s) — yêu cầu HTTP treo bị huỷ THẬT, luồng nhận lỗi,
lệnh đóng được gửi, Turso nhả khoá. Tầng 2 chỉ có ở Turso (kho file `file:` không qua fetch) → **CHƯA KIỂM được trên Turso thật**; bài thử
dựng một máy chủ Hrana GIẢ trong tiến trình (HTTP, `url: http://127.0.0.1:<cổng>`) để kiểm fetch riêng bị gọi với signal và huỷ đúng hạn.
Lỗi huỷ của tầng 2 tới sau khi tầng 1 đã ném → không đổi lời báo. `rollback()` cũng có hạn (nuốt lỗi như cũ).
- **Khởi động** (`createTables`, `seedDefaultData`, nâng cấp `nang_cap/`): cờ `dangKhoiDong` trong `initDatabase` → mọi câu dùng
  `KHOI_DONG_MS` 120 s (bước nâng cấp có thể `UPDATE` cả bảng). Quá hạn ở đây: bước nâng cấp hỏng → `nangCapHong` như hôm nay (quầy vẫn mở,
  đường kho 503); câu tạo bảng hỏng → `startServer` ném, Render khởi động lại (hôm nay: treo mãi, không bao giờ `listen`).
- `index.js` (bắt lỗi cuối, dòng 216) và `mocLoiKho` (1558): nhận thêm `KHO_QUA_HAN` → 503 + code (so đúng hằng lời như `CAU_LOI_KHO`).
  Route nào tự `res.status(500).json({ error: err.message })` vẫn được móc đổi thành 503 + code đúng — không sửa từng route.

**Ghi quá hạn mà kho thật ra đã ghi thì sao?** Không cần đọc lại kiểm, vì quá hạn câu ghi được xếp VÀO ĐÚNG lớp "mất mạng giữa chừng"
đã có từ KET-NOI-1 — không tạo trạng thái mới:
1. Một câu `run()` tự cam kết: có thể đã ghi → lời báo đã nói "chưa biết đã ghi chưa, xem lại trước khi bấm lại" (như mất mạng).
2. Câu GIỮA giao dịch quá hạn: `close()` → giao dịch không bao giờ commit → không ghi gì. Nếu câu treo trả lời muộn, nó vẫn nằm trong giao
   dịch đã bị đóng → bị huỷ.
3. `commit` quá hạn: có thể đã ghi. Đường tiền chính (chốt phiên thanh toán, `utils/giuCho.js`) đổi phiên `cho` → xong trong CÙNG giao dịch
   tạo đơn, và quầy gửi lại với cùng mã (`api.js:435-437` `thuLai: 'co_ma'`) → lần gửi lại thấy phiên đã chốt, trả đúng bản đã ghi, không
   ghi hai lần. Thu nợ có `409 DA_THU_ROI` (CLAUDE.md §8). Các đường ghi tiền khác (huỷ đơn / hoàn, ví) hôm nay đã phải chịu đúng ca này khi
   mất mạng lúc commit — phiếu không đổi luật tiền (Cấm), nên giữ nguyên; ghi CHƯA KIỂM: vùng huỷ / hoàn / ví CHƯA được rà đường tiền
   (CLAUDE.md §8), mình không khẳng định chúng chống trùng.
→ Không vào "Dừng hỏi khi" vế 2 vì đường tiền có cách biết (phiên / 409); đúng hơn: trường hợp mù đã tồn tại từ trước, hạn không làm nó
rộng ra. Nếu bạn muốn chặt hơn → Q2.

**Con số hạn — luồng hợp lệ dài nhất.** Hạn đặt THEO MỖI CÂU, không theo cả yêu cầu → luồng dài gồm nhiều câu nhỏ **không bị chặn**:
| Luồng | Cách chạy (đọc lượt này) | Câu nặng nhất | Ổn với hạn? |
|---|---|---|---|
| Sao lưu đêm `GET /backup/tu-dong` (backup.js:342) và tải toàn bộ `/export-all` (324) | đọc theo trang `LIMIT 5 OFFSET n` (backup.js:25, 36) | một trang 5 dòng (OFFSET lớn → quét dài dần) | đọc ≤ 10 s/lần — CHƯA ĐO trên kho thật |
| Khôi phục `POST /restore` (454) | MỘT giao dịch, mỗi dòng một `INSERT` (`utils/khoiPhuc.js:71`) | một INSERT; `commit` cuối | ≤ 15 s/câu — commit lớn CHƯA ĐO |
| Đối soát tháng | `chiDoc` truyền hạn riêng 15 s/câu, 50 s/lượt | đã có | giữ nguyên |
| Nâng cấp lúc khởi động | `chayNangCap` | `UPDATE` cả bảng | 120 s/câu |
| Ảnh món / ảnh App / tiếng báo | base64 ≤ 200 KB / dòng (`utils/anhMon.js:7`) | một `INSERT`/`SELECT` một dòng | ≤ 10/15 s — xem A4 (ô ~74 KB đã treo) |
**CHƯA ĐO** thời gian thật trên Turso: người gác chặn công cụ Render (đọc dòng `[CHAM]` sẵn có), máy không có khoá Turso. Đề xuất: trước khi
gộp, chủ quán / chat đọc `GET /api/ket-noi` (hoặc nhật ký `[CHAM]` 7 ngày) xem `lau_nhat_ms` — nếu có câu đơn lẻ > 5 s thì báo lại.

## 3. A2 — hạn chờ quầy → máy chủ

**Phương án A (chọn): hạn đặt TRONG `goiFetch`** (chỗ fetch duy nhất của api.js) — mọi đường `request` / `upload` / `download` / `layByte`
tự có hạn, không đường nào quên được. Tín hiệu riêng của nơi gọi (`request` `han` 188–197, `layByte` 258–261) GỘP với hạn mặc định bằng
cách nối tay (`signal` của nơi gọi `addEventListener('abort')` → huỷ bộ điều khiển chung) — KHÔNG dùng `AbortSignal.any` (thiếu ở Edge / Safari cũ). `HAN_MAC_DINH_MS = 20000`; `HAN_TAI_LEN_MS = 60000` (upload ảnh, khôi phục); `HAN_SAO_LUU_MS = 300000`
(tải sao lưu toàn bộ / một bảng). Hết hạn → `QUA_HAN` (không gửi lại — như GIAO-3 D3). Hạn phủ cả lúc đọc thân trả về (`readBody`), không chỉ
lúc chờ dòng đầu.
Thêm một lối xuất `fetchCoHan(url, tuy)` = `goiFetch` có hạn, trả `Response` nguyên dạng — 19 chỗ fetch trần đổi đúng chữ `fetch(` →
`fetchCoHan(` + một dòng import mỗi file (6 file). **Không đổi cách màn đọc kết quả** (`res.json()`, `res.ok`, `data.success`) → không đổi hành
vi lúc thành công / lỗi máy chủ, chỉ thêm "quá hạn". `NGUONG_FETCH` 19 → **0**.
**Phương án B:** chuyển cả 19 chỗ sang `api.get/post` — đổi cách bắt lỗi từng màn (api ném khi `!res.ok`, `pkgApi` hôm nay trả `{error}`),
phải rà 19 nhánh lỗi + In hoá đơn (luật thiết kế 5). Nhiều dòng, rủi ro K5 → loại; ghi Phát hiện để chuyển dần khi chạm tới (LUAT §3).

## 4. A3 — không vòng quay vô hạn
Sau A2, **không lời gọi nào treo quá 20 s** (hoặc hạn riêng) → mọi `try/finally` đều tắt vòng quay. Phần còn lại là màn "tắt quay nhưng không
nói gì / màn trắng". Thành phần dùng chung `components/ThuLai.jsx` (~20 dòng): `<ThuLai loi={…} onThuLai={…} />` hiện "Máy chủ chậm — bấm
Thử lại" khi `loi.code === 'QUA_HAN'` (lỗi khác: hiện lời lỗi + nút Thử lại). Gắn vào các màn vòng quay toàn màn ở bảng mục 4a.

### 4a. Các màn vòng quay (kiểm kê bằng agent phụ chỉ đọc; mình đọc lại tận mắt các dòng in đậm)
Hôm nay **mọi** màn đều có thể quay mãi khi máy chủ treo (không hạn ở đâu cả) — A2 chữa phần này cho tất cả cùng lúc. Sau A2 còn lại:

| Nhóm | Màn (file:dòng) | Khi lỗi / quá hạn | Việc trong phiếu |
|---|---|---|---|
| **d — quay mãi CẢ KHI có lỗi** | **`components/CapHang.jsx:71`** (catch :26 chỉ báo, `nhatKy` giữ null) · `components/DoiQua.jsx:111` (:22-24) · `pages/Settings.jsx:889`, `:1635` ("Đang tải SP…" khi danh sách rỗng) · `pages/Kho/XemPhieu.jsx:54` ("Đang tải ảnh…", `.catch(()=>{})` :33) | chữ "Đang tải" ở lại vĩnh viễn | gắn `ThuLai` (5 chỗ) |
| **vụ 05.12** | **`pages/InvoiceSettings.jsx:795`** — `loadAll` có hạn riêng (:333) nhưng **`await getLogo()` :625 không hạn** | quay mãi | A2 (`logoCache` có hạn) + `ThuLai` khi tải lỗi lần đầu |
| **vụ 05.12** | **`pages/TramIn/index.jsx:61`** `Promise.all([… getLogo()])` trong `lam` — một lời treo → `ban` = true, mọi nút In khoá tới khi tải lại trang | khoá nút | A2 đủ (lời treo nay ném `QUA_HAN` → `lam` báo lỗi :51, mở khoá :52) |
| a — đã có lời + nút | `CaiDat/AmThanh.jsx:81`, `CaiDat/HangThe.jsx:102`, `CaiDat/QuangCao.jsx:89` | ổn | không đụng |
| b — có lời, không nút | `ManKetThuc.jsx:59`, `CaiDat/DanhGiaGoogle`, `GiaoHang`, `GioHoatDong`, `InPhieu`, `Customers.jsx:481`, mọi màn `Kho/*` (`.catch(setLoi)`) | hiện lời lỗi, không quay | không đụng (đã không quay mãi) |
| c — tắt quay nhưng hiện TRỐNG không lời | `ViKhach.jsx:111`, `NhomGiaBan.jsx:80`, `Customers.jsx:340`, `DiscountCodes.jsx:262`, `Orders.jsx:551`, `:687`, `Refunds.jsx:50`, `Reports.jsx:191/290/395`, `Settings.jsx:792`, Bán hàng `BanHangMoi.jsx:101-117` (lưới món trống) | trông như "không có dữ liệu" | **Q5** — đề xuất ĐỂ SAU (ghi Phát hiện): không phải vòng quay vô hạn, 12 màn × ~4 dòng vượt ngân sách |

Đề xuất `ThuLai` gắn đúng 6 chỗ (nhóm d + InvoiceSettings) ≈ 20 + 6×4 = ~45 dòng.

## 5. A4 — logo
- **Nguyên nhân thật vì sao đọc ô ~74 KB treo trên Turso: CHƯA TÌM RA, CHƯA KIỂM.** Máy không có khoá Turso (`TURSO_DATABASE_URL` rỗng), không
  có bản sao kho thật. Dữ kiện đọc được làm giả thuyết "ô lớn là treo" YẾU ĐI: ảnh món base64 tới 200 KB/dòng (`utils/anhMon.js:7`, bước
  `037_anh_mon.js:3` ghi "chạy chắc trên Turso"). Giả thuyết còn lại (cần đo trên kho thật, theo thứ tự): (a) dòng `store_logo` cụ thể bị hỏng
  (UPSERT lúc 15:39 treo giữa chừng); (b) `node-fetch` 2.7 của libsql đọc thân nén lớn; (c) mạng Render ↔ Turso lúc đó. Đề xuất đo: chat chạy
  `SELECT length(value) FROM pos_settings WHERE key='store_logo'` rồi `SELECT value …` trên vỏ Turso (`turso db shell`) — không cần máy.
  Dù gốc là gì, A1 + A2 bảo đảm lần sau chỉ mất ≤ 18–20 s và hiện lời rõ.
- **Thu nhỏ: kho KHÔNG có thư viện ảnh** (grep `package.json`, `client/package.json`, `package-lock.json`: không `sharp` / `jimp` / `pngjs` /
  `jpeg-js` / `pako`). Phiếu: "không có → hỏi" → **Q1**. Đề xuất: **quầy thu nhỏ bằng canvas của trình duyệt** (sẵn có, không thư viện mới —
  dùng lại hàm thu nhỏ có sẵn của quầy `client/src/pages/Kho/anh.js` — chỉ import, không sửa logic; nếu hàm không nhận tham số cạnh / trần thì
  thêm tham số mặc định, giữ nguyên lời gọi cũ — KHUON_LOI bổ sung 11.11 K6) về ≤ 400 px cạnh dài, JPEG/PNG; **máy chủ chặn** ảnh > 40 KB (413
  `LOGO_QUA_LON`, lời tiếng Việt) thay cho giới hạn 500 KB hôm nay (`settings.js:51`). Máy chủ không tự thu nhỏ.
- Câu kiểm sau khi lưu (`settings.js:270`) đổi thành `SELECT length(value) AS n …` — không đọc lại cả ô; trả `logo` về từ chính base64 vừa ghi
  (quầy đang dùng `data.logo` để lưu bộ nhớ đệm).

- **Sao lưu đêm đụng đúng dòng logo** (soát kế hoạch tìm ra; mình đọc lại `backup.js:30-49`): `readTablePaged` đọc `SELECT * FROM
  pos_settings … LIMIT 5` → trang chứa `store_logo` đọc cả ô. Sau A1 trang đó báo 503 thay vì treo — sao lưu đêm sẽ HỎNG mỗi đêm cho tới
  khi logo được thu nhỏ / tải lại. `backup.js` NGOÀI Phạm vi → không sửa; chủ quán tải lại logo (đã thu nhỏ) ngay sau khi gộp là đủ. Ghi
  Phát hiện.

## 6. A5 — phép kiểm khoá (chỉ THÊM vào `kiem_tra_truoc_khi_giao.js`)
- (a) `server/database.js`: `createClient(` chỉ xuất hiện dạng `bocHan(createClient(` (2 chỗ); hàm `bocHan` có `coHan`. Phá thử: một
  `createClient(` không bọc → ĐỎ.
  _(Sau khi làm — soát lần 4: tên thật là `taoKetNoi` + lối `db` (`coHan`), không có hàm `bocHan`; C2 canh `ketNoi.execute/transaction/batch…` ngoài lối `db` và `getDb(` ngoài database.js.)_
- (b) C1 đã có đếm `fetch(` trần → hạ `NGUONG_FETCH` về 0 (được phép). Thêm: trong `api.js` đúng MỘT `fetch(` và nằm trong `goiFetch` có
  `signal` + `setTimeout`. Phá thử: `fetch(` thứ hai trong api.js → ĐỎ.
- (c) bài thử `cong_cu/thu_HANCHO1.js` (khuôn `thu_DOISOATNHANH.js` + `thu_GIAO3.js`: libsql thật trên kho tạm, bọc `execute` cho "không bao giờ
  trả lời", hạn rút ÷50 qua `HAN_KHO` xuất ra; màn thật gói esbuild + api.js thật, `setTimeout` dài rút ngắn). "Đồng hồ giả" = rút hạn ÷50
  như hai bài trên — không chờ thật 10 s.

## 7. Ca thử ↔ nghiệm thu (bài `thu_HANCHO1.js`, ~300 dòng)
| Ca | Nghiệm thu | Nội dung | Đỏ trên gốc? |
|---|---|---|---|
| S1 | A1 đọc | GET route đọc cài đặt, kho treo → 503 `KHO_QUA_HAN` trong ≤ DOC_TONG_MS, đúng 2 lần đọc lại | ĐỎ (treo) |
| S2 | A1 ghi | `run()` treo → 503 `KHO_MAT_KET_NOI` lời "chưa biết đã ghi", gửi ĐÚNG 1 lần | ĐỎ |
| S3 | A1 giao dịch | câu thứ 2 trong giao dịch treo → route trả lời (không treo ở rollback), kho không có dòng nào của giao dịch | ĐỎ |
| S4 | A1 commit | commit treo → lỗi ghi, không gửi lại | ĐỎ |
| S5 | A1 hai người cùng bấm | giao dịch A treo + đóng; giao dịch B ngay sau ghi được (khoá ghi được nhả) — kho file | ĐỎ |
| S6 | A1 khởi động | câu tạo bảng treo → `initDatabase` ném trong ≤ KHOI_DONG_MS | ĐỎ |
| S7 | A1 Đối soát | `han` riêng vẫn thắng mặc định (15 s > 10 s) | xanh cả hai — hồi quy (đã có trong thu_DOISOATNHANH) |
| S8 | A1 `[CHAM]` | yêu cầu quá hạn in đúng một dòng `[CHAM]` | ĐỎ |
| Q1 | A2 | `api.get` máy chủ giả treo → `QUA_HAN` trong ≤ 20 s (rút), không gửi lại | ĐỎ |
| Q2 | A2 | `upload` / `download` treo → `QUA_HAN`; `download` dùng hạn sao lưu | ĐỎ |
| Q3 | A2 | `fetchCoHan` treo khi đang đọc THÂN → `QUA_HAN` | ĐỎ |
| Q4 | A2 | `getLogo()` máy chủ treo → trả '' trong ≤ hạn (trạm in không đứng) | ĐỎ |
| Q5 | A3 | màn InvoiceSettings (gói esbuild) máy chủ treo → hiện "Máy chủ chậm — bấm Thử lại"; bấm → gọi lại | ĐỎ |
| L1 | A4 | logo > 40 KB → 413 `LOGO_QUA_LON`, không ghi | ĐỎ |
| L2 | A4 | câu kiểm sau lưu không `SELECT value` (đếm câu gửi kho) | ĐỎ |
| K1–K6 | A6 (K5) | phải KHÔNG bị chặn: sao lưu `/tu-dong` đủ trang khi mỗi câu chậm 0,6×hạn; khôi phục nhiều dòng; Đối soát tháng; nâng cấp câu chậm 2×DOC_MS; tải ảnh món 200 KB; logo ≤ 40 KB lưu được | xanh cả hai (luồng hợp lệ) |
| P1–P2 | A5 (a)(b) | phép kiểm mới đỏ khi cài lại `createClient(` trần / `fetch(` thứ hai | — (phép tĩnh) |
| S9 | A1 tầng 2 | máy chủ Hrana GIẢ treo → fetch riêng bị huỷ sau `HTTP_MS`, ổ cắm đóng | ĐỎ |
| Q6 | A3 | `ThuLai` gắn ở CapHang, DoiQua, Settings (SP), XemPhieu (ảnh): máy chủ treo → hiện "Thử lại" thay "Đang tải" (một ca / màn, gói esbuild) | ĐỎ |
| L3 | A4 | hàm thu nhỏ logo: ảnh 1600×1200 → cạnh dài ≤ 400, ≤ 40 KB; ảnh nhỏ 200×100 không phóng | ĐỎ (chưa có) |
| K5, K8a–K8b | A6 | phải KHÔNG bị chặn: ảnh 200 KB (ảnh món / ảnh App) ghi rồi đọc lại đủ — K5, tầng kho; xuất toàn bộ `GET /export-all` (cùng hàm `dungTepSaoLuu` với cửa đêm `/tu-dong`) và khôi phục `POST /restore` theo route thật khi từng câu chậm 0,6×hạn — K8a / K8b (vòng soát 3; trước đó kế hoạch ghi nhầm "K7–K8": K7 của bài thử là ca khác — khôi phục ở quầy dùng hạn sao lưu) | xanh cả hai |
Đột biến `viec/HAN-CHO-1/dot_bien.py` (~12; thêm `BV-HTTP` bỏ fetch riêng, `BV-THU-LAI` ThuLai luôn trả null): `BV-DOC` bỏ hạn đọc mặc định · `BV-GHI` · `BV-TX` bỏ hạn trong giao dịch · `VS-TX-KHONG-DONG` hạn mà không
`close()` (S3 phải bắt: rollback treo) · `BV-KHOI-DONG` · `VS-DOC-GUI-LAI-GHI` câu ghi quá hạn bị gửi lại (S2) · `BV-QUAY` bỏ hạn goiFetch ·
`VS-QUAY-CHI-DAU` hạn chỉ phủ dòng đầu, không phủ thân (Q3) · `BV-LOGO-CO` · `VS-LOGO-DOC-LAI`.

## 8. Đường song song (K4) đã rà
- Mọi lối tạo client: `createClient(` trong database.js = 2 chỗ (31, 1696) — cả hai bọc.
- Mọi lối fetch quầy: 19 chỗ ngoài api.js + 1 trong api.js — tất cả qua `goiFetch`.
- Khoản "rollback treo": cả `beginTransaction().rollback` (1740) lẫn khối BEGIN/ROLLBACK tay lúc khởi động (908–930) — khối sau đi qua client đã bọc.
- `catch` nuốt lỗi (`.catch(() => {})`): `logoCache.js:52` làm mới ngầm — giữ (có hạn rồi thì không treo nền).

## Ngân sách
Code ~210 dòng (database.js ~45, settings.js ~10, api.js ~30, 6 file đổi fetch ~12, ThuLai.jsx ~20 + gắn vào màn ~3/màn, thu nhỏ logo ~20,
kiem_tra ~30, tầng 2 fetch riêng ~10) ≈ 230 + thử ~380 (máy chủ Hrana giả + 4 màn ThuLai). **Vượt ngân sách ~15% / ~25%** — lý do: tầng 2
(huỷ thật, giữ khoá Turso) và ca cho đủ 6 chỗ ThuLai mà bản soát chỉ ra; bỏ tầng 2 thì về ~220 / ~330 (→ Q3).

## 9. Cần chủ quán quyết
- **Q1 (A4, thư viện):** kho không có thư viện thu nhỏ ảnh. Đề xuất: **quầy thu nhỏ bằng canvas** (không thư viện mới) + **máy chủ chặn > 40 KB**.
  Bạn chỉ cần trả lời "đồng ý Q1".
- **Q2 (A1, commit quá hạn):** đề xuất xử như mất mạng hôm nay ("chưa biết đã ghi chưa"), KHÔNG đọc lại kiểm — vì chốt phiên thanh toán gửi lại
  an toàn và phiếu cấm đổi luật tiền. "đồng ý Q2".
- **Q3 (con số):** đọc 10 s/lần, 18 s cả câu · ghi 15 s · khởi động 120 s · quầy 20 s · tải lên 60 s · sao lưu 5 phút. "đồng ý Q3".
- **Q4 (LOGO-CHO-1):** nhánh này chưa có LOGO-CHO-1 và máy không được tự ghép main. Đề xuất: bạn bấm **Update branch** trên GitHub cho
  `viec/HAN-CHO-1` sau khi LOGO-CHO-1 gộp; máy sẽ kéo bằng `git pull --ff-only` lúc mở phiên. Nếu LOGO-CHO-1 đổi `settings.js` / `logoCache.js`,
  mục 5 sẽ chỉnh theo code mới.
- **Q5 (A3, màn "trống không lời"):** 12 màn nhóm c (bảng 4a) hết quay nhưng hiện trống như không có dữ liệu. Đề xuất: phiếu này chỉ chữa nhóm
  d + màn vụ 05.12 (đúng chữ "không vòng quay vô hạn"), nhóm c ghi Phát hiện cho việc sau. Muốn làm luôn thì ngân sách code thành ~260 dòng.
  "đồng ý Q5" = để sau.

## 10. Agent phụ soát kế hoạch (4 câu) — đã soát, đã sửa vào kế hoạch
1. Ngoài Phạm vi: không. Sửa: chỗ thu nhỏ ảnh của quầy là `client/src/pages/Kho/anh.js` (trong Phạm vi), không phải `server/utils/anhMon.js`.
2. Ngắn hơn: không đáng kể; gợi ý `fetch` riêng của libsql → thêm thành tầng 2 (huỷ thật).
3. Ca thiếu → đã thêm: S9, Q6 (4 màn ThuLai còn lại), L3 (thu nhỏ — bỏ theo Q1), ảnh App = K5, xuất / nhập Excel = K8a / K8b (thêm ở vòng soát 3 — câu này trước ghi "K7–K8" mà bài chưa có); A7 → mục 11.
4. Đường song song: `createClient(` chỉ 2 chỗ; `db.transaction` 1; quầy không có XMLHttpRequest / EventSource / sendBeacon; fetch ra ngoài của máy
   chủ (Ahamove, payOS) đã có `AbortSignal.timeout`. Sót → đã thêm: sao lưu đêm đọc dòng logo (mục 5, Phát hiện); gộp tín hiệu trong `goiFetch`.
   Sai sự thật đã sửa: `tx.close()` không gửi lệnh đóng khi yêu cầu còn treo; nhánh `query()` 1626 ném nguyên KHO_QUA_HAN với câu ghi; "18 < 20"
   chỉ đúng cho một câu.

## 11. A7 — đề xuất khuôn lỗi (chat ghi, máy không sửa `KHUON_LOI.md`)
> **K9 · Lời gọi không có hạn chờ.** Đã gây: 05.12 ô `store_logo` đọc không trả lời → POST /logo, Cài đặt hoá đơn, trạm in đứng mãi (libsql và
> fetch đều không tự đặt hạn). Dấu hiệu: `await` một thứ ngoài tiến trình (kho, máy chủ, cổng) mà không thấy con số ms nào. Chặn: hạn đặt ở CỬA
> DUY NHẤT (máy chủ: `taoKetNoi` + lối `db` qua `coHan` trong `server/database.js`; quầy: `goiFetch` trong `client/src/utils/api.js`), phép kiểm C2 trong
> `kiem_tra_truoc_khi_giao.js` + bài thử chạy trong `npm test`; hạn câu GHI không gửi lại; đổi hạn phải có ca "luồng dài phải KHÔNG bị chặn".
