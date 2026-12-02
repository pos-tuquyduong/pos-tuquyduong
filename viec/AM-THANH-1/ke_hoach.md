# AM-THANH-1 — Kế hoạch

Nền: main `e0a7d965` + commit phiếu `8299817`. Việc THƯỜNG (không tiền) → chạy thẳng, không chờ duyệt. Có tải tệp → soát bảo mật CÓ.
Mọi dòng dưới đây đọc từ code thật trong lượt này (tên file + chỗ), không từ hồ sơ.

## 0. Điều đã đọc và rút ra (K1)

| Chỗ | Đọc được |
|---|---|
| `client/src/components/DonAppNoi.jsx` | `TIENG_CHUONG` 3 tiếng (khớp `server/routes/settings.js:26`); `keuChuong(tieng, amLuong)` tạo tiếng bằng Web Audio; chuông đơn App kêu ở `useDonApp` sau khi đọc `/settings` (3 khoá `don_app_chuong_*`), chỉ khi `mayOQuan()` |
| `client/src/components/CaiDatChuong.jsx` | thẻ chuông gắn cùng `GioHoatDong` ở `Settings.jsx` (dòng `tab === 'gioHoatDong'`) |
| `client/src/pages/DonApp.jsx` (hàm `thuChuong`) | tự đọc `/settings` rồi `keuChuong` |
| `client/src/pages/GiaoHang/index.jsx:75` | đã kêu `keuChuong('ding'/'bip')` khi tới giờ gọi tài xế / quá phút nhắc. **Ngoài Phạm vi** |
| `client/src/pages/BanHang/ManQr.jsx` hàm `hoi` | hỏi phiên 3 giây / lần; `viec === 'xong'` chạy đúng MỘT lần nhờ `daXong` → chỗ gắn tiếng "tiền chuyển khoản đã về" |
| `server/routes/products.js` khối ANH-MON-1 | khuôn: `express.raw` giới hạn, kiểm kiểu theo byte đầu, băm SHA-256 12 ký tự, GET công khai theo `:id/:phienBan`, cache immutable |
| `server/routes/settings.js` ~dòng 157 | kiểm `don_app_chuong_*`: tiếng chỉ trong 3 tiếng cũ |
| `server/routes/backup.js` `BANG_KHONG_XUAT_EXCEL` | `['pos_anh_mon','kho_anh_phieu']`; `cong_cu/thu_SAOLUU2.js` D2c/D2e khoá danh sách này |
| `client/src/utils/api.js` | `api.request` có sẵn gửi body nhị phân (Kho/SanPham.jsx dùng cho ảnh); chưa có hàm GET trả byte |
| Tín hiệu máy in | in qua `inQuaIframe` (components/InPhieu.jsx) — chỉ GiaoHang/ và InvoicePrint gọi, cả hai NGOÀI Phạm vi; `ManKetThuc.jsx` không có tín hiệu "máy in báo lỗi" (hộp in của trình duyệt không trả lỗi máy in) |
| Tín hiệu Ahamove | màn Giao hàng chỉ có "tới giờ gọi / nhắc" (GiaoHang/index.jsx:75, ngoài Phạm vi); KHÔNG có chuyển trạng thái "tài xế nhận / huỷ" |

→ A2 chốt: **2 việc có tín hiệu trong Phạm vi** = (1) Đơn App mới, (2) Tiền chuyển khoản đã về. (3) máy in lỗi, (4) Ahamove nhận / huỷ → **Phát hiện**, không thêm tín hiệu mới.
(GiaoHang đang kêu `keuChuong('ding'/'bip')` cứng — giữ nguyên chữ ký `keuChuong(tieng, amLuong)` nên không gãy; gán được nó cho "việc" cần sửa file ngoài Phạm vi → Phát hiện.)

## 1. Thiết kế (một chỗ cho mỗi thứ)

**Máy chủ**
- `server/utils/amThanh.js` — MỘT chỗ cho: hằng số có tên (`GIOI_HAN_AM_THANH = 100 * 1024`, `SO_TIENG_TOI_DA = 12`, `THOI_LUONG_TOI_DA_MS = 6000`, `TEN_TOI_DA = 40`, `CACH_AM_THANH`), danh sách tiếng có sẵn (`ding`, `chuong`, `bip` — thay mảng cứng ở settings.js), danh sách VIỆC (mã · tên · 3 khoá cài đặt; việc "Đơn App mới" dùng đúng khoá CŨ `don_app_chuong_*`, việc mới `am_thanh_ck_ve_*`), `loaiAmThanh(buf)` (kiểm kiểu theo BYTE ĐẦU: mp3 = `ID3` hoặc khung 0xFFEx hợp lệ · m4a/aac = hộp `ftyp` ở byte 4 hoặc ADTS 0xFFFx lớp 00 · wav = RIFF…WAVE · ogg/opus = `OggS`), `kiemCaiDatAmThanh(settings)` (tiếng hợp lệ = có sẵn hoặc `tai:<số>`; bật 0/1; âm lượng nguyên 0–100; dùng cho CẢ khoá cũ và mới → bỏ chép lặp ở settings.js).
- `server/routes/am-thanh.js`, gắn `/api/pos/am-thanh` ở `server/index.js`:
  - `GET /` (đăng nhập, không cần quyền riêng — quầy nào cũng cần biết để kêu): trả `{ co_san, tieng[], viec[] }`; `viec[]` đã gộp cài đặt (bật · tiếng · âm lượng) + `duong` của tiếng tải lên. Tiếng được gán đã bị xoá / lạ → trả `ding` (một chỗ rơi về Ding).
  - `POST /?ten=&thoi_luong_ms=` (`manage_settings`, thân thô ≤ 100 KB): kiểm tên 1–40 ký tự · thời lượng nguyên 0–6000 · kiểu theo byte đầu · tối đa 12 (đếm NGAY trong câu INSERT, kiểm `changes` — hai người cùng tải khi còn 1 chỗ chỉ một người qua). Băm SHA-256 12 ký tự = `phien_ban`.
  - `DELETE /:id` (`manage_settings`): MỘT giao dịch — đổi mọi khoá `*_tieng` đang `tai:<id>` về `ding` rồi xoá dòng; trả danh sách tên việc đã về Ding.
  - `GET /:id/:phienBan` CÔNG KHAI: chỉ byte tiếng, `Content-Type` theo kiểu đã kiểm lúc lưu, `nosniff`, cache immutable; phiên bản không khớp → 404.
- `server/nang_cap/044_am_thanh.js` — bảng `pos_am_thanh` (id, ten, loai, du_lieu base64, phien_ban, kich_thuoc, thoi_luong_ms, tao_luc = `getNow`). Chỉ THÊM.
- `settings.js`: nhập `kiemCaiDatAmThanh` thay đoạn kiểm chuông cũ (cùng hành vi + nhận thêm `tai:<id>` và khoá mới). `backup.js`: thêm `pos_am_thanh` vào `BANG_KHONG_XUAT_EXCEL` kèm lý do (đúng A5).

**Quầy**
- `DonAppNoi.jsx`: `keuChuong(tieng, amLuong, duong)` — MỘT hàm; có `duong` thì tải byte (một lần, nhớ trong máy) + giải mã + phát; mọi lỗi → rơi về tiếng Ding. Thêm `keuViec(ma, { thu })`: một lời gọi `GET /am-thanh`, tôn trọng "bật / tắt" (trừ khi `thu`). `useDonApp` dùng `keuViec('don_app')` thay đoạn đọc `/settings`. Điều kiện "Máy ở quán" giữ nguyên.
- `api.js`: thêm `layByte(endpoint)` (một chỗ fetch có sẵn `goiFetch`; không thêm `fetch` trần).
- `ManQr.jsx`: ngay sau `daXong.current = true` ở nhánh `viec === 'xong'` của `hoi` → `keuViec('ck_ve')`. Không kêu ở "Xác nhận tay" (là việc của chính nhân viên) và không kêu khi hết giờ / huỷ.
- `CaiDat/AmThanh.jsx` mới (chuyển trọn phần chuông từ `CaiDatChuong.jsx` vào; xoá `CaiDatChuong.jsx` — không để code chết); `theCaiDat.js` thêm `amThanh: 'manage_settings'`; `menu.js` thêm nút "Âm thanh" ở nhóm "Cài đặt quán" (tuKhoa am thanh · chuong · tieng bao · chuong don app), gỡ `chuong don app` khỏi "Giờ mở cửa"; `Settings.jsx` bỏ `<CaiDatChuong />` khỏi `gioHoatDong`, thêm nhãn + nhánh `amThanh`, thêm dòng ghi chú ở màn Sao lưu; `DonApp.jsx` `thuChuong` → `keuViec('don_app', { thu: true })`.
- Ở máy trước khi gửi: đọc thời lượng bằng `decodeAudioData` (> 6 giây → báo, không gửi); tệp > 100 KB → báo luôn, không gửi.

## 2. Phương án A / B

| Phần | A (chọn) | B | Lý do chọn |
|---|---|---|---|
| Cách lưu việc ↔ tiếng | giữ 3 khoá `don_app_chuong_*`; việc mới thêm 3 khoá `am_thanh_<mã>_*`; giá trị tiếng = `ding\|chuong\|bip\|tai:<id>` | bảng riêng `pos_am_thanh_viec` | A: không bảng thứ hai, khoá cũ nguyên giá trị (A1); ~0 dòng nâng cấp thêm |
| Cách phát | Web Audio: tải byte một lần (`layByte`) → `decodeAudioData` → phát; âm lượng chỉnh được cả trên iPhone | thẻ `new Audio(url)` | A: một đường phát cho cả tiếng có sẵn và tải lên; B: iOS bỏ qua `volume` |
| Danh sách việc | MỘT danh sách ở máy chủ, màn đọc từ `GET /am-thanh` | danh sách chép ở máy chủ và máy | A: không chép hai nơi (LUAT §2) |
| Xoá tiếng đang gán | giao dịch đổi khoá về `ding` + xoá dòng | để mồ côi, lúc phát rơi về Ding | A: đúng chữ A3 ("các việc đó về Ding, báo rõ"); lúc phát vẫn rơi về Ding phòng dữ liệu lạ |

Ước lượng: máy chủ ~170 dòng (`amThanh.js` 80 · `am-thanh.js` 85 · nâng cấp 15) · quầy ~230 dòng (`AmThanh.jsx` ~170 gồm phần chuông chuyển sang · DonAppNoi +25 · api +10 · ManQr +2 · còn lại vài dòng), trừ ~70 dòng của `CaiDatChuong.jsx` bị xoá. Tổng gần ngân sách 350.

## 3. Ca thử ↔ mục nghiệm thu (`cong_cu/thu_AMTHANH1.js`, KHÔNG sinh số ca từ file)

| Mục | Ca |
|---|---|
| A3 | tải đúng 100 KB qua 200; 100 KB + 1 → 413 `AM_THANH_QUA_LON`; byte đầu giả (ảnh PNG đổi đuôi .mp3, chữ thường) → 400 `AM_THANH_KHONG_HOP_LE`; 4 loại thật (mp3 ID3, mp3 khung, m4a, aac ADTS, wav, ogg) → 200 và `Content-Type` đúng; `thoi_luong_ms` 6000 qua / 6001 → 400; tên 40 ký tự qua / 41 → 400; tên rỗng → 400; 12 tiếng qua / tiếng thứ 13 → 400 `AM_THANH_DAY`; **hai người cùng tải khi còn 1 chỗ → đúng 1 qua** |
| A3 quyền | nhân viên không `manage_settings` tải / xoá → 403; không đăng nhập → 401 |
| A4 | GET công khai (không token) trả đúng byte + `Content-Type` + `Cache-Control` immutable + `nosniff`; phiên bản cũ / sai → 404; id không phải số → 404 |
| A3 xoá | xoá tiếng đang gán cho "Đơn App mới" và "Tiền CK về" → cả hai về `ding`, trả đúng tên hai việc, khoá khác không đổi; xoá tiếng chưa gán không đổi gì; xoá lại lần hai không nổ |
| A1 khoá cũ | `don_app_chuong_bat/_tieng/_am_luong` đặt trước vẫn đọc đúng ở `GET /am-thanh` (`viec[don_app]`); PUT /settings nhận `tai:<id>`, từ chối `tai:abc`, `chuong2`, âm lượng 101; **K5**: khoá cũ `ding\|chuong\|bip` + âm lượng 0 / 100 vẫn qua |
| A1 mặc định | chưa cài gì → "Đơn App" bật Ding 70 (như hôm nay); "Tiền CK về" TẮT (hôm nay không kêu) |
| A2 | quét `ManQr.jsx`: `keuViec('ck_ve')` nằm trong nhánh `viec === 'xong'` sau `daXong.current = true`, KHÔNG nằm ở `xacNhanTay` / `huy`; chạy giả lập `hoi` 3 lượt "xong" → kêu đúng 1 lần (esbuild dựng `ManQr` không vẽ — hoặc dựng hàm kêu qua `keuViec` giả); `useDonApp` giữ điều kiện `mayOQuan` + chỉ kêu id mới |
| A4 phát | `keuChuong` dựng bằng esbuild với `AudioContext` + `api.layByte` giả: có `duong` → tải 1 lần dù gọi 3 lần, phát; `layByte` ném lỗi → kêu Ding; giải mã lỗi → kêu Ding; âm lượng 0 → im; không `duong` → như cũ (3 tiếng không đổi) |
| A5 | `backup.js` `BANG_KHONG_XUAT_EXCEL` có `pos_am_thanh`; D2c không đòi bảng này; ghi chú trong `Settings.jsx` có đúng câu |
| A1 giao diện | `theCaiDat.js` có `amThanh: manage_settings`; `menu.js` có "Âm thanh" cho người có quyền, ẩn với người không; "chuong don app" tìm ra "Âm thanh" chứ không còn ra "Giờ mở cửa"; `Settings.jsx` `gioHoatDong` không còn `CaiDatChuong`; `CaiDatChuong.jsx` đã xoá |
| 044 | bước chạy 2 lần không đổi; có đủ cột; không đụng bảng khác |

Luồng hợp lệ phải KHÔNG bị chặn (K5): tải 100 KB đúng; mọi 4 định dạng thật; khoá chuông cũ giữ nguyên; chuông đơn App ở máy chưa bật "Máy ở quán" vẫn KHÔNG kêu (như hôm nay); `GiaoHang` vẫn gọi `keuChuong('ding')` một-đối-số được; bài thử cũ `thu_GIAODIEN1` A14 đòi `keuChuong` còn được xuất.

**Bài thử cũ phải sửa vì hành vi ĐÃ duyệt đổi** (LUAT §6.8 — là bài SỬA thường, mỗi cái đỏ trên gốc, có `SỐ CA`): `thu_SAOLUU2` D2e/D2f (+`pos_am_thanh`) · `thu_GONMENU1` A3c + `thu_GIAODIEN2` (nút "Âm thanh") · `thu_GIAODIEN1` A15 + `thu_BAO1b` A2 (`CaiDatChuong.jsx` dời sang `AmThanh.jsx`). Trước khi ghi bất kỳ bài nào vào `## Bài thử cũ sửa` sẽ chạy bản GỐC bài đó trên code mới (LUAT §6.9) — đỏ thì là bài sửa thường, không phải mục đó.

## 4. Đột biến (`dot_bien.py`, mỗi cái đối chứng xanh trên bản chưa đột biến)

VS-: kiểm byte đầu chỉ nhìn đuôi tên; nới trần (`> GIOI_HAN` → `>`/`+1`); đếm 12 dùng `>` thay `>=`; bỏ kiểm quyền; kêu lặp (bỏ `daXong`); xoá tiếng không đổi khoá về `ding`; `GET` công khai bỏ kiểm phiên bản.
BV-: gỡ kiểm byte đầu; gỡ quyền ở POST / DELETE; gỡ giới hạn thân thô; gỡ đếm 12; gỡ khoá `don_app_chuong_*` khỏi danh sách việc; gỡ `keuViec('ck_ve')`; gỡ `pos_am_thanh` khỏi danh sách miễn sao lưu.

## 5. Đường song song cần canh (K4)

- `keuChuong` có 4 nơi gọi (DonAppNoi, DonApp.jsx, GiaoHang, CaiDatChuong) → mỗi nơi một ca / một dòng grep; GiaoHang ngoài Phạm vi, giữ chữ ký cũ.
- Danh sách tiếng có sẵn xuất hiện ở `settings.js` + `DonAppNoi.jsx` → còn MỘT chỗ chép phía quầy (`TIENG_CHUONG` vì A14 của thu_GIAODIEN1 đòi); grep cả hai trước khi sửa.
- Mọi chỗ kiểm cài đặt có tên `don_app_chuong_*` / `TIENG_CHUONG` (grep cả repo).
- Chỗ khác đọc `pos_settings` mà gán khoá `*_tieng` (xoá tiếng phải đổi hết).
- `.catch(() => {})` / `catch {}` rỗng trong phần mới: chỉ ở chỗ phiếu cho phép (rơi về Ding) và có `console.warn`.

## 6. Ngoài phạm vi (ghi Phát hiện, không làm)

(3) máy in báo lỗi / lệnh in kẹt · (4) Ahamove tài xế nhận / huỷ · gán "tới giờ gọi tài xế / nhắc" của `GiaoHang/index.jsx` cho một việc · thử tay Safari (iPad / iPhone) — máy chủ mây không có.

## 7. Bổ sung sau khi agent soát kế hoạch (đã grep lại từng chỗ)

Agent soát (chỉ đọc) báo KHÔNG ra ngoài Phạm vi, KHÔNG có cách ngắn hơn đáng kể. Sót đã nhận và đưa vào kế hoạch:
- **Bài cũ gãy thêm** (cùng loại "hành vi đã duyệt đổi", LUAT §6.8 — mỗi bài sửa phải có ca đỏ trên gốc): `thu_GONMENU2.js:122` (B2c khoá số nút "Cài đặt quán" 7 → 8) · `thu_ANHMON1.js:279` (G5) và `thu_KHOGON2.js:370` (B5a) khớp chuỗi cứng `['pos_anh_mon', 'kho_anh_phieu']` → thêm `pos_am_thanh` · `thu_SAOLUU2.js:116,118,120` (chuỗi replace cứng + `mien.length === 2` → 3). Cùng với `thu_GIAODIEN1` A14/A15, `thu_BAO1b` A2, `thu_GIAODIEN2` A1e/A2j, `thu_GONMENU1` A3c. Mỗi bài sửa: bản mới thêm ≥ 1 ca ĐỎ trên gốc (không chỉ nới), ghi `SỐ CA`.
- **Ca còn thiếu, thêm vào `thu_AMTHANH1.js`:** (a) `AmThanh.jsx` có đủ: danh sách (tên · thời lượng · dung lượng · ▶ · Xoá), nút "+ Tải tiếng lên", bảng việc (chọn tiếng · âm lượng · bật/tắt · ▶ thử) — quét cấu trúc + đột biến; tuKhoa `am thanh`, `tieng bao`, `chuong` tìm ra "Âm thanh". (b) Phía máy: tệp > 100 KB và thời lượng > 6 giây → KHÔNG gửi (dựng hàm kiểm thuần ở phía máy, chạy bằng esbuild). (c) `tao_luc` đúng dạng `getNow` (`YYYY-MM-DDTHH:mm:ss`, không hậu tố); mọi lỗi có `error` tiếng Việt + `code`. (d) A5: `BANG_KHOI_PHUC` không chứa `pos_am_thanh`; khoá `*_tieng` trỏ `tai:<id>` mà dòng không còn (sau khôi phục / xoá tay) → `GET /am-thanh` trả `ding`. (e) A5 lý do chọn: đã đọc `backup.js` — chỉ có xuất Excel theo `BACKUP_TABLES` và danh sách miễn, KHÔNG có đường gửi tệp nhị phân → dùng danh sách miễn như ảnh món.
- **A6 đỏ trên gốc:** `bang_chung_do.txt` ghi bài mới + từng bài cũ sửa chạy trên cây `8299817^` (gốc, trước mọi sửa) kèm `SỐ CA` chạy trên code đã vá.
- **A7 thử tay:** báo cáo ghi 3 thao tác cho chủ quán thử trên điện thoại; phía máy ghi rõ đã thử được gì (Chrome headless có sẵn: wav / mp3 qua kiểm cấu trúc + giả lập) và điều CHƯA kiểm (Safari / iPad / iPhone, tiếng thật qua loa).
