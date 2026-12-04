# P17 — Kế hoạch: trạm in Windows + hàng đợi in ở POS

> Lời thường: quán sắp có máy tính Windows + 2 máy in (bill XP-Q80BS, tem Q361U). Mình đề xuất cài trên máy Windows một chương trình nhỏ
> ("trạm in") cứ vài giây hỏi POS "có gì cần in không", vẽ tờ in **bằng đúng mẫu bill / tem đang dùng** rồi gửi thẳng ra máy in qua dây mạng,
> và hỏi máy in "còn giấy không, có kẹt không" để báo về POS. Bên POS thêm một "hàng đợi in" để không lệnh in nào bị mất.
> Bạn cần: trả lời 5 câu ở cuối (đã có đề xuất, chỉ cần xác nhận).

## 0. Code đã đọc trong lượt này (K1)
- In qua trình duyệt hôm nay: `client/src/components/InvoicePrint.jsx:93-104` (dựng việc in bằng `dungBoIn`), `:236-330` (`inBill`: lấy số HĐ,
  ghi `POST /settings/invoice/log`, dựng HTML tờ bill rồi `inQuaIframe`); `client/src/components/InPhieu.jsx` (`Tem`, `PhieuPhaChe`, `taiLieuIn`,
  `inQuaIframe`); hàm thuần `client/src/utils/inPhieu.js` (`docBoIn`, `dungTem`, `dungPhieuPhaChe`, `dungBoIn`); `client/src/utils/hoaDon.js:159-257`
  (`dungHoaDon` / `danhSachTo`, dòng "IN LẠI · LẦN n" với n = `so_lan_in` + 1).
- Dữ liệu bill: `server/routes/hoaDon.js` (`dungHoaDon`, `so_lan_in` = đếm `pos_invoice_logs`). Ghi lần in: `server/routes/settings.js:325-370`.
- Đơn App: `server/nang_cap/006_don_app.js` (pos_don_app → phiên → `pos_phien_thanh_toan.order_id`); quầy hỏi đơn App mỗi 15 s
  (`client/src/components/DonAppNoi.jsx`). Tiếng báo: `server/utils/amThanh.js` mảng `VIEC` (thêm việc = thêm một dòng).
- Khoá máy riêng có sẵn: `server/utils/khoaSaoLuuPos.js` (băm SHA-256 + so thời gian không đổi), `server/utils/manKhach.js` (khoá máy ghép, thu hồi).
- Bộ chạy bước: `server/nang_cap/chay.js` (bước chỉ THÊM, `themCot`). Sao lưu: `server/routes/backup.js:100-136` danh sách bảng.
- Bản mẫu: `ban_mau_pos/ban_mau_pos.html:418-445` (sổ lệnh in: `da` / `cho` / `loi`, in lại tăng `lan`), `:470-492` (đơn App tự in),
  `:780-800` (Cài đặt in › "Máy in trạm in đang thấy"); `ban_mau_pos/DAC_TA.md` luật 4, 5.

## 1. Chọn cách in (A2) — phần quyết định lớn nhất

| | **A. Electron + driver Windows** | **B. Trạm tự vẽ chữ bằng lệnh máy in** | **C (chọn). Trạm vẽ bằng Edge có sẵn + gửi lệnh máy in qua mạng** |
|---|---|---|---|
| Mẫu bill / tem | đúng mẫu (vẽ trang POS) | **vẽ lại mẫu lần 2** → lệch dần, trái Cấm "không đổi mẫu" | đúng mẫu: Edge mở trang vẽ của POS (cùng `HoaDonTo` / `Tem` / `PhieuPhaChe`) |
| Phụ thuộc | Electron ~90 MB + electron-builder; **máy mây không dựng được bộ cài** (người gác chặn cài thư viện, không tải được Electron) | không | Node chính hãng (tải lúc cài, khoá SHA-256) + Microsoft Edge có sẵn trong Windows 10/11. **Không thư viện npm nào** |
| Cắt từng liên | phụ thuộc cài driver | lệnh cắt `GS V` | lệnh cắt `GS V` sau MỖI liên (chắc chắn, không phụ thuộc driver) |
| Biết hết giấy / kẹt (A3, B2) | chỉ khi driver báo — nhiều driver không báo → in "thành công" mà không ra giấy | đọc thẳng máy | đọc thẳng máy: ESC/POS `DLE EOT 1..4` (bill), TSPL `ESC !?` (tem), trước và sau mỗi tờ |
| Thử được ở máy mây | không | có | có: Node + Chromium (cùng lõi với Edge) có sẵn ở đây |
| Ước lượng trạm | ~150 dòng | ~450+ | ~300 |

→ **Chọn C**. Đổi lại: hai máy in phải cắm **dây mạng** cùng mạng với máy Windows (Q1). Cắm USB thôi thì cần driver + đường in khác — không làm
trong P17 (ghi Phát hiện nếu chủ quán chỉ dùng USB).

## 2. Thiết kế

### 2.1 Máy chủ POS
- **Bước 059** `server/nang_cap/059_tram_in.js` (chỉ THÊM 2 bảng):
  - `pos_lenh_in` (id, order_id — KHÔNG khoá ngoại (xoá đơn ở `orders.js:1955-1964` ngoài Phạm vi không được hỏng), loai `bill|tem|pha_che`,
    to_so (tem: ly thứ mấy; bill: số liên của lệnh — MỘT lệnh bill cho cả các liên, trạm cắt `GS V` giữa các liên), lan (1 = in lần đầu), nguon
    `quay|app`, trang_thai `cho|dang_in|da_in|loi|bo|in_tay`, ma_loi, tao_luc, tao_boi, nhan_luc, xong_luc, xu_ly_boi) + chỉ mục
    (trang_thai, id) và UNIQUE (order_id, loai, to_so, lan) — hai lần gọi đua nhau không đẻ lệnh đôi.
  - `pos_tram_in` (một dòng id = 1): ma_bam, tao_luc, tao_boi, thu_hoi_luc, bao_luc (lần trạm báo gần nhất), may (JSON trạng thái 2–3 máy).
- **`server/utils/hangDoiIn.js`** (một chỗ cho mọi quy tắc hàng đợi):
  - `themLenh(orderId, { loai[], soLien, tem[], inLai, nguon, nguoi })` — quầy gửi ĐÚNG lựa chọn của đơn đó (loại tờ bật / tắt ở `InvoicePrint`
    `chon`, "1 tờ / 2 tờ" ở `ManKetThuc.jsx`, tem từng ly khi in lại); máy chủ chỉ kiểm hợp lệ (loại có trong chế độ 2/3 máy, số liên 1..3, ly có
    thật). Đơn App (không ai chọn) → theo `invoice_print_set`. Tem / phiếu pha chế: `lan` = số lần tờ đó đã `da_in|in_tay` + 1. Bill: "LẦN n"
    dùng ĐÚNG bộ đếm hôm nay (`so_lan_in` + 1 của `hoa_don`) — một bộ đếm cho bill dù in qua trình duyệt hay trạm.
  - `themDonApp()` — LƯỜI: mỗi lần trạm hỏi việc, tìm đơn App đã trả (pos_don_app ⨝ phiên ⨝ pos_orders paid) chưa có lệnh, tạo sau lúc bật trạm
    in, trừ đơn đã huỷ / hoàn → thêm lệnh `nguon='app'`. Một chỗ này phủ MỌI đường trả tiền của App (payOS, SePay, Tingee, ví) — không phải cài móc vào từng route (K4).
  - `nhanLenh(may)` — câu UPDATE có điều kiện `trang_thai='cho'` + kiểm `changes` (hai trạm / hai lượt hỏi không nhận cùng lệnh). Thứ tự (B1):
    đơn đang in dở (đã có tờ `da_in|dang_in`) → đơn quầy → đơn App; cùng nhóm theo id. Đang "Tạm dừng in đơn App" → bỏ qua lệnh `app` (B4).
    Nối `pos_orders`: đơn đã bị xoá → lệnh thành `bo`, không trả cho trạm.
  - `ghiKetQua(id, { ok, ma_loi })` — `dang_in → da_in | loi` (chỉ khi đang `dang_in`). Lệnh bill `da_in` ghi MỘT dòng `pos_invoice_logs` (như
    trình duyệt ghi một dòng cho cả các liên, `InvoicePrint.jsx:236-256`): số HĐ cấp bằng CÙNG hàm với `GET /settings/invoice/next-number`, ghi bằng
    CÙNG hàm với `POST /settings/invoice/log` — hai hàm tách ra `utils/soHoaDonIn.js`, route settings.js gọi lại. `printed_by` = người tạo lệnh
    (đơn App: tên "Đơn App", id NULL). Không đổi số đếm `so_lan_in` / số HĐ / thống kê (`settings.js:294-307, 508-521`, `donThu.js:151`).
  - Lệnh `dang_in` quá 2 phút (trạm sập giữa chừng) → `loi` mã `MAT_KET_NOI` — có thể đã ra nửa tờ, nên KHÔNG tự in lại (luật 5).
  - `inLai(lenhId | orderId+tờ, nguoi)` — lệnh `loi` cũ → `bo`, thêm lệnh mới `lan+1`, ghi người bấm (B4b nhật ký).
  - `inTay(orderId, nguoi)` — "In bằng máy này": mọi lệnh `cho` của đơn → `in_tay` (trạm bật lại không in trùng, B3).
- **`server/utils/khoaTramIn.js`** — tạo / thu hồi / kiểm khoá `tram_…` (dùng lại hàm băm + so của `khoaSaoLuuPos.js` / `manKhach.js` nếu xuất
  được không đổi lời gọi cũ; không thì khuôn y hệt); chặn theo IP
  chỉ đếm lần SAI (trạm hỏi mỗi vài giây — trần đếm cả lần đúng như khoá sao lưu sẽ chặn oan, K5).
- **`server/routes/in.js`** mount `/api/pos/in`:
  - nhân viên (`authenticate`): `GET /tom-tat` (đếm lỗi, chờ, đơn App chờ, trạm sống/tắt), `GET /lenh` (danh sách màn Trạm in), `POST /lenh`
    (quầy gửi in), `POST /in-lai`, `POST /in-tay`, `POST /tam-dung-app` · `/in-tiep-app` (B4; ai bán hàng cũng bấm được — Q4).
  - chủ quán (`owner` + PIN chủ quán, khuôn `nd/khoaSaoLuu.js`): `POST /khoa-tram` (tạo, hiện MỘT lần), `DELETE /khoa-tram`, IP 2–3 máy, chế độ 2/3 máy.
  - trạm (`Authorization: Tram <khoa>`, KHÔNG nhận vé nhân viên, vé nhân viên KHÔNG mở được cửa trạm): `POST /tram/bao` (trạng thái máy, ≤ 15 s),
    `POST /tram/nhan` (nhận một lệnh + dữ liệu vẽ CHỈ của đơn trong lệnh đó), `POST /tram/xong/:id`. Khoá sai / đã thu hồi → 401.
- `server/index.js` +1 dòng mount; `settings.js` chặn ghi tay các khoá của trạm; `backup.js`: CẢ HAI bảng vào `BACKUP_TABLES` (bài `thu_SAOLUU2`
  D2c đòi mọi bảng của `nang_cap`) và vào `BANG_KHONG_KHOI_PHUC` (khuôn `pos_man_khach_may`, `backup.js:187`) — khôi phục file cũ KHÔNG làm sống
  lại lệnh `cho` (trạm in lại = trái luật 5); `pos_tram_in` bỏ cột `ma_bam` khi xuất (khuôn `pos_pin_chu_quan` `boCot`). `utils/donThu.js`
  `BANG_THEO_DON` thêm `pos_lenh_in`. `amThanh.js` +1 việc `in_loi` "Máy in báo lỗi" (bật mặc định).

### 2.2 Quầy (client/src)
- `pages/TramIn/VeTrang.jsx` — trang vẽ cho trạm, route `/tram-in/ve` NGOÀI đăng nhập, **không gọi API**: trạm bơm dữ liệu lệnh vào trang, trang
  vẽ bằng ĐÚNG thành phần đang in (`HoaDonTo`, `Tem`, `PhieuPhaChe`, cùng CSS). HTML tờ bill đang viết trong `InvoicePrint.jsx inBill` → tách ra
  một hàm dùng chung (in qua trình duyệt và trạm cùng gọi — một mẫu, một chỗ).
- `InvoicePrint.jsx`: Cài đặt "In qua trạm" bật → bấm In = `POST /in/lenh` mang đúng lựa chọn của đơn (loại tờ, số liên, tem) rồi gọi
  `onPrintComplete` ngay khi máy chủ nhận lệnh (màn kết thúc mở lại lưới món như hôm nay); tắt → y như hôm nay (K5). Màn in lại (Lịch sử đơn
  `Orders.jsx:1205` dùng cùng `InvoicePrint`) thêm chọn từng tem ly (B4b).
- `utils/tramIn.js` (hàm thuần, có bài thử): trạng thái thanh (đỏ / vàng / N đơn App / không gì) từ `tom-tat`.
- `components/ThanhTramIn.jsx` gắn trong `Layout.jsx` (thấy ở MỌI màn): hỏi `GET /in/tom-tat` theo nhịp 10 s (khuôn `DonAppNoi.jsx`);
  ĐỎ khi có lệnh lỗi + tiếng `in_loi` (máy "ở quán" mới kêu, như chuông đơn App); VÀNG "Trạm in đang tắt" khi trạm im > 30 s mà có lệnh chờ;
  "N đơn App chờ in" khi tạm dừng.
- `pages/TramIn/index.jsx` — màn "Trạm in" trong Quản lý › In bill & tem: đơn lỗi / đang chờ (GIỮ tới khi bấm "In lại"), "In bằng máy này",
  "Tạm dừng in đơn App" / "In tiếp", trạng thái từng máy; phần chủ quán: tạo / thu hồi khoá, IP máy, chế độ 2/3 máy, nút tải bộ cài.
- Build `client/dist`.

### 2.3 Trạm `tram_in/` (Node, không thư viện npm)
- `tram_in.js` — vòng chính: báo trạng thái mỗi 10 s; hỏi việc; vẽ; in; báo kết quả. Chỉ GỌI RA POS (https), không mở cổng nào.
- `ve.js` — mở Edge chạy ngầm (`--headless --remote-debugging-pipe`, không mở cổng mạng), nạp `/tram-in/ve`, chụp đúng khung tờ ở 203 dpi,
  đổi ra điểm đen / trắng.
- `may_in.js` — bill: ảnh → `GS v 0` + `GS V` cắt **sau từng liên**; tem 40×30: `SIZE/GAP/CLS/BITMAP/PRINT` (TSPL); đọc trạng thái trước và sau mỗi
  tờ: không sẵn sàng → KHÔNG gửi (lệnh nằm chờ); hết giấy / kẹt sau khi gửi → báo `loi`.
- `cai_tram_in.cmd` (bấm đúp): tải Node chính hãng (khoá SHA-256 ghi sẵn), chép trạm vào `%LOCALAPPDATA%`, hỏi dán khoá trạm một lần (lưu bằng DPAPI
  của Windows), tạo lối tắt Khởi động. `khay.ps1`: biểu tượng góc màn hình (xanh / đỏ) bằng thư viện có sẵn của Windows.
- POS phục vụ bộ cài ở `GET /api/pos/in/bo-cai` (chủ quán), file lấy từ `tram_in/` — không có bản nhị phân nào trong kho.

## 3. Ước lượng dòng (ngân sách phiếu ~600 + ~400 thử)
| Phần | Dòng |
|---|---|
| Máy chủ: 059 (~35) · hangDoiIn (~130) · khoaTramIn (~45) · soHoaDonIn (~0, dời từ settings.js) · routes/in (~140) · index/settings/backup/donThu/amThanh (~12) | ~360 |
| Quầy: VeTrang (~60) · tách HTML bill (~0, dời) · InvoicePrint (~40) · tramIn.js (~20) · ThanhTramIn (~40) · màn Trạm in (~150) · Layout/App/menu (~6) | ~315 |
| Trạm: tram_in (~110) · ve (~80) · may_in (~70) · cài + khay (~50) | ~310 |
| **Cộng code** | **~980** (vượt ~600 — Q5) |
| Thử: `cong_cu/thu_P17.js` (~350) · `tram_in/thu_tram.js` (~150) | ~500 |

Phương án ít dòng hơn đã xét và bỏ: (i) bỏ màn Trạm in, dồn vào Lịch sử đơn — B2 / B3 đòi màn GIỮ đơn lỗi + nút tạm dừng, Lịch sử đơn sẽ phình;
(ii) trạm tự vẽ (B) — ít dòng POS hơn nhưng vẽ mẫu lần 2; (iii) bỏ đọc trạng thái máy — mất A3 / B2.

## 4. Ca thử ↔ Nghiệm thu

`cong_cu/thu_P17.js` (kho thử thật qua `server/` — chạy trên gốc phải ĐỎ vì chưa có `/api/pos/in`, bảng 059):

| Mục | Ca |
|---|---|
| A1 | khoá trạm: tạo chỉ chủ quán (nhân viên → 403, sai PIN → từ chối); khoá hiện một lần, kho chỉ giữ băm; khoá sai / đã thu hồi → 401; vé nhân viên mở cửa trạm → 401; khoá trạm mở cửa nhân viên (`/orders`, `/customers`, `/in/lenh`, `/hoa-don/:id`) → 401 |
| A1 | khoá trạm đọc dữ liệu: `/tram/nhan` chỉ trả đơn của lệnh vừa nhận (không có đường đọc đơn theo id tuỳ ý) |
| A3 | `/tram/bao` ghi `bao_luc` + trạng thái máy; im > 30 s → `tom-tat` báo trạm tắt; máy báo `het_giay` → hiện ở `tom-tat` |
| B1 | thứ tự: đơn dở > quầy > App (dựng 3 đơn ngược thứ tự tạo); đơn App đã trả tự vào hàng (lười) đúng MỘT lần khi hỏi hai lần song song; đơn App chưa trả không vào |
| B1 | hai lượt `nhan` cùng lúc → mỗi lệnh chỉ một lượt nhận được (ca hai người cùng bấm) |
| B2 | `xong` báo lỗi → `loi`, lần hỏi sau KHÔNG trả lại lệnh đó; `dang_in` quá hạn → `loi MAT_KET_NOI`, không trả lại |
| B2/B4b | `in-lai` → lệnh mới `lan = n+1`, lệnh lỗi cũ `bo`; dữ liệu vẽ mang `in_lai` + `lan`; ghi người bấm; nhân viên thường bấm được |
| B2 | tờ bill in qua trạm ghi `pos_invoice_logs` → `so_lan_in` tăng như in trình duyệt |
| B3 | trạm tắt: lệnh vẫn `cho`; `in-tay` → `in_tay`; trạm bật lại hỏi việc → không nhận lệnh đó |
| B4 | tạm dừng App: lệnh App không được nhận, lệnh quầy vẫn được; `tom-tat` đếm N đơn App chờ; "In tiếp" → nhận lần lượt; không tự bật lại (không có hạn giờ) |
| B5 | chế độ 2 máy: phiếu pha chế không vào hàng; 3 máy: có; số liên bill theo cài đặt |
| B1 | đơn bị xoá sau khi vào hàng → không trả cho trạm; đơn App huỷ / hoàn trước khi in → không vào hàng |
| B2 | lệnh bill 2 liên `da_in` → ĐÚNG một dòng `pos_invoice_logs`, số HĐ kế tiếp +1 (không nhảy cóc); `GET /lenh` vẫn trả đơn lỗi tới khi có người in lại |
| B2/B3/B4 quầy | `utils/tramIn.js`: có lỗi → đỏ; trạm im + có lệnh chờ → vàng; tạm dừng → "N đơn App chờ in"; `amThanh` có việc `in_loi`; `Layout.jsx` gắn `ThanhTramIn` (đột biến gỡ → đỏ) |
| B4b | in lại chọn tem ly 2/3 → đúng một lệnh tem `to_so=2`; chọn chỉ phiếu pha chế → không có lệnh bill; lựa chọn "1 tờ" của đơn → lệnh bill 1 liên |
| B5 | chế độ 2 máy + quầy gửi `pha_che` → 400 (không lặng lẽ in ra máy bill) |
| sao lưu | hai bảng có trong `BACKUP_TABLES` + `BANG_KHONG_KHOI_PHUC`; tệp xuất không có `ma_bam`; `thu_SAOLUU2` xanh |
| C1 K5 | không bật trạm: `InvoicePrint` vẫn in qua trình duyệt — `thu_P16.js` xanh, bản mẫu 186 đạt, mọi bài cũ xanh |

`tram_in/thu_tram.js` (C2, không cần máy in thật): dựng lệnh ESC/POS (ảnh 1 bit, `GS V` sau từng liên — đếm đúng số lần cắt); dựng TSPL tem;
đọc byte trạng thái giả (hết giấy, kẹt, nắp mở, bình thường); máy in giả bằng ổ cắm TCP cục bộ: báo hết giấy → trạm không gửi, lệnh chưa nhận;
lỗi sau khi gửi → báo `loi`, không gửi lại; POS giả 401 → trạm dừng hỏi + biểu tượng đỏ; vẽ trang thật bằng Chromium có sẵn trong máy mây
(cùng lõi Edge) → ảnh rộng đúng 576 điểm, tờ in lại có "IN LẠI · LẦN n". Máy không có Chromium (cổng PR chỉ `npm ci`) → in CHƯA KIỂM, không
báo đỏ (khuôn `cong_cu/thu_KHODONVI1.js:429-432`). A1 tĩnh: `tram_in/` không có `listen` / `createServer` (chỉ gọi ra). A3: nhịp báo của trạm
là hằng số ≤ 15 s, POS giả đo được ≥ 2 lần báo trong 25 s.

Đột biến (`viec/P17/dot_bien.py`): VS-thu-tu-app-truoc, VS-loi-tu-in-lai, VS-in-tay-khong-danh-dau, VS-tam-dung-chan-ca-quay, VS-khoa-ve-nhan-vien-mo-cua-tram,
VS-nhan-khong-kiem-changes, VS-lan-khong-tang, BV-tram-401, BV-dang-in-qua-han, BV-cat-tung-lien … (ghi đủ tên + bảng chỗ vá ở `trang_thai.md`).

Đường song song phải canh (K4): mọi đường trả tiền đơn App (gom bằng truy vấn lười, không móc route); mọi nơi gọi in (`InvoicePrint` sau bán,
Lịch sử đơn in lại, Giao hàng `GiaoHang/index.jsx` dùng `inQuaIframe` — giữ đường trình duyệt, ghi rõ); hai đường dựng HTML bill (trình duyệt / trạm)
→ một hàm.

Luồng hợp lệ KHÔNG được chặn (K5): quán chưa có trạm (in trình duyệt y cũ); đơn huỷ / hoàn chỉ còn bill (`dungBoIn` giữ luật); đơn không món pha
(gói, thẻ) không tem; in lại đơn cũ chưa từng qua trạm; App tạm dừng mà quầy vẫn in; nhân viên không quyền quản lý vẫn in lại được (B4b).

## 5. Chưa kiểm được ở máy mây (sẽ ghi CHƯA KIỂM)
In ra giấy thật, dao cắt thật, byte trạng thái thật của XP-Q80BS / Q361U (TSPL `ESC !?` trên máy Xprinter phải ĐO), Edge thật trên Windows,
biểu tượng khay, tự chạy khi bật máy, bộ cài trên Windows. → 3 bước thử tay C4 của phiếu + gửi ảnh trang tự kiểm tra.

## Câu hỏi cho chủ quán / chat duyệt
- **Q1 (mới — cách cắm máy):** mình đề xuất cắm **dây mạng** cho cả hai máy in vào cùng modem với máy Windows (để in thẳng + biết hết giấy /
  kẹt). Bạn cắm được dây mạng cho cả hai máy không? (Được → làm như kế hoạch. Chỉ USB được → mình dừng phần trạm, hỏi lại.)
- **Q2 (thư viện / phần mềm, phiếu mục "Thư viện mới"):** trạm dùng **Node chính hãng** (tải từ nodejs.org lúc cài, khoá mã băm) + **Edge có sẵn
  trong Windows**; không thư viện npm nào, không sửa `package.json` của POS. Đề xuất: duyệt.
- **Q3 (mẫu tờ in lại):** luật 4 nói mọi tờ in lại có "IN LẠI · LẦN n". Hôm nay bill đã có; **tem và phiếu pha chế chỉ in "IN LẠI"** (chưa có số
  lần; bản mẫu tem thì có "IN LẠI n"). Đề xuất: thêm " · LẦN n" sau nhãn IN LẠI của tem và phiếu pha chế (chữ nhãn chủ quán đặt giữ nguyên) —
  đây là sửa nhỏ mẫu đã chốt nên cần bạn gật.
- **Q4 (màn Trạm in & bản mẫu):** bản mẫu chưa có màn "Trạm in" riêng. Đề xuất: KHÔNG sửa bản mẫu (186 phép giữ nguyên); màn Trạm in theo đúng
  khối có sẵn của bản mẫu (Cài đặt in › "Máy in trạm in đang thấy" + sổ lệnh in `da/cho/loi`); nút "Tạm dừng in đơn App" ai bán hàng cũng bấm được.
- **Q5 (ngân sách):** ước ~980 dòng code (phiếu ~600) vì có 3 phần (máy chủ, quầy, trạm) và màn Trạm in. Đề xuất: chấp nhận; phương án ngắn hơn
  hoặc vẽ mẫu lần 2 hoặc bỏ phần báo hết giấy (mục 3).

## Soát kế hoạch (agent phụ chỉ đọc, 03.12) — đã sửa vào kế hoạch
- Bill tách theo liên → 2 dòng log, số HĐ nhảy cóc → một lệnh bill / đơn, một dòng log, số HĐ + log dùng chung hàm với settings.js.
- Lựa chọn riêng của đơn (loại tờ, "1 tờ / 2 tờ") bị mất → quầy gửi lựa chọn, máy chủ chỉ kiểm hợp lệ; `onPrintComplete` khi máy chủ nhận lệnh.
- Xoá đơn (orders.js ngoài Phạm vi) → không khoá ngoại, nối `pos_orders` khi nhận lệnh; `donThu.js BANG_THEO_DON`.
- Sao lưu: bỏ bảng khỏi sao lưu làm đỏ `thu_SAOLUU2` D2c → vào `BACKUP_TABLES` + `BANG_KHONG_KHOI_PHUC`, bỏ cột băm khi xuất.
- Đơn App huỷ / hoàn trước khi in → không vào hàng. Chromium thiếu ở cổng PR → CHƯA KIỂM, không đỏ.
- Thêm ca: A1 tĩnh (không mở cổng), A3 nhịp, phần quầy B2/B3/B4 (hàm thuần + gắn Layout), B4b chọn tem ly, B5 chặn `pha_che` ở chế độ 2 máy.
