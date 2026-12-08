# THONG-BAO-KM-1 — Kế hoạch: bảng gửi thông báo cho khách

## Nói ngắn cho chủ quán

**Việc này là gì:** thêm một màn "Gửi thông báo khách" trong Quản lý. Bạn soạn một tin (ví dụ "Món mới: Trà gừng mật ong"), chọn gửi cho ai, xem trước
trên khung màn khoá, bấm "Gửi thử cho tôi" để nhận trên điện thoại của bạn, rồi gửi ngay hoặc hẹn giờ. Có danh sách tin đã hẹn (sửa / huỷ được) và tin
đã gửi (gửi tới bao nhiêu máy, bao nhiêu lỗi). Máy chủ tự giữ các luật: chỉ gửi cho khách đã đồng ý nhận tin ưu đãi, mỗi khách tối đa 1 tin / ngày,
không gửi trong giờ im lặng 21:00–08:00, mỗi tin chỉ gửi một lần.

**Bạn cần làm gì:** đọc mục **"Câu hỏi cho chủ quán"** ở cuối (9 câu, câu nào cũng có đề xuất của mình). Đồng ý hết thì chỉ cần trả **"duyệt kế hoạch,
đồng ý đề xuất"**; muốn khác câu nào thì ghi số câu + ý bạn. Có một điều cần biết trước: việc này **lớn hơn ngân sách phiếu** (khoảng 830 dòng code
so với 450) — lý do và cách cắt ở câu Q8.

Máy KHÔNG mở được demo (người gác chặn công cụ đọc artifact) — kế hoạch dựa theo mô tả B7 trong phiếu. Màn sẽ có đúng 4 thẻ phiếu ghi.

---

## 1. Code thật đã đọc (lượt này)

| Chỗ | Điều đọc được |
|---|---|
| `server/utils/thongBao.js:36-59` | hàng đợi trong bộ nhớ `hangDoi` (tối đa 200 việc), `chayHang` chạy TUẦN TỰ từng việc, `xep` thêm việc |
| `server/utils/thongBao.js:63-95` | `guiApns`, `guiWeb`, `canGo` (gỡ máy khi APNs 410 / BadDeviceToken / Unregistered, Web 404 / 410) |
| `server/utils/thongBao.js:98-119` | `guiDon`: đọc máy `cho_phep = 1` của khách, vòng gửi từng máy, gỡ máy hỏng, ghi `tb_da_gui` — vòng gửi + gỡ máy là phần sẽ tách ra dùng chung |
| `server/utils/thongBao.js:29-33` | công tắc `tb_bat` (Cài đặt › App khách hàng) — tắt thì không gửi gì |
| `server/routes/kh/thietBi.js:31-48` | `docMay`: `cho_phep` nếu có phải là `{ don_san_sang: boolean }`; cột `cho_phep` = 0/1 |
| `server/routes/kh/thietBi.js:51-68` | `ghiMay`: `ON CONFLICT (loai, dia_chi) DO UPDATE` — mỗi lần App mở là ghi lại `cho_phep` |
| `server/routes/kh/index.js:554-556` | ba cửa `/thiet-bi` khai ở đây (handler ở thietBi.js) |
| `server/nang_cap/047_thong_bao.js` | bảng `tb_thiet_bi` (loai apns / webpush, dia_chi, cho_phep), `tb_da_gui`; bước cao nhất hiện là `075_ho_tro_tram.js` |
| `server/routes/quang-cao.js:20, 26-28, 141, 185` | đã có: danh sách nơi mở `DICH = ['menu','mon','uudai','tracnghiem','']`, `demKyTu` (đếm ký tự nhìn thấy, đã xuất ra), kiểm mã món có thật |
| `server/utils/membershipStatus.js:84-96` | `hangNhieuKhach` — hạng hiện tại của MỌI khách (2 câu đọc) — dùng lại cho "gửi theo hạng" |
| `server/utils/danhSachQuyen.js:14-45` | một nguồn danh sách quyền; nhóm "App khách hàng" có sẵn |
| `server/utils/xoaTaiKhoan.js:150, 281` | khách xoá tài khoản → dòng khách đổi `phone = 'XOA-<id>'` (xuất `TIEN_TO`); máy của họ trong `tb_thiet_bi` KHÔNG bị gỡ |
| `server/viec/duong.js` | khuôn mục nghiệp vụ: `router.use(authenticate, chặn nâng cấp hỏng)`, `doc` / `ghi` qua `trongGiaoDich`, lỗi `{ error, code }` |
| `server/index.js:137, 226-247` | mount `/api/pos/viec`; `startServer` — hiện KHÔNG có `setInterval` nào trong `server/` (grep) |
| `pos_users` (`server/database.js:72-81`) | tài khoản nhân viên KHÔNG có cột SĐT → không biết "điện thoại của người đang đăng nhập" là máy nào (xem Q1) |
| `client/src/pages/QuanLy/menu.js:56-83` | lưới Quản lý; nhóm "Khuyến mãi" có "Quảng cáo trên App" |
| `cong_cu/thu_THONGBAO1.js` | khuôn thử có sẵn: APNs GIẢ (http2 trên 127.0.0.1 qua `APNS_MAY_CHU`), Web Push GIẢ giải mã được — dùng lại, không gọi Apple / Google thật |

---

## 2. Thiết kế từng phần — phương án A / B

### P1 · Tách phần gửi dùng chung (B1) — `server/utils/thongBao.js`
- **A (chọn):** tách từ `guiDon` một hàm `guiCacMay(dsMay, apns, web)` → `{ so, thanhCong, loi[] }` (vòng gửi + `choLuot` + gỡ máy hỏng). `guiDon` gọi
  hàm này (hành vi không đổi); mục mới gọi cùng hàm. Hàng đợi thêm **làn ưu tiên**: việc tin "đơn sẵn sàng" luôn được lấy trước việc quảng cáo
  (một tin quảng cáo gửi 1.000 máy mất ~50 giây ở 20 máy / giây — không để khách đứng quầy chờ tin đơn). ~+20 dòng.
- **B:** mục mới tự viết vòng gửi riêng → chép luật gỡ máy / giãn cách — trái "một quy tắc một hàm". Loại.

### P2 · Đồng ý nhận tin ưu đãi (B2) — `thietBi.js` + bước nâng cấp
- **A (chọn, xác nhận đề xuất phiếu):** bước `076_thong_bao_km.js` thêm cột `tb_thiet_bi.khuyen_mai INTEGER NOT NULL DEFAULT 0` (qua `themCot`, tự sao
  lưu bảng). `POST /thiet-bi` nhận thêm `cho_phep.khuyen_mai` (boolean, tuỳ chọn); **không gửi = 0 = KHÔNG nhận tin ưu đãi**. App bản cũ (chưa có câu
  xin phép) mỗi lần mở gửi lại không có `khuyen_mai` → về 0 — đúng ý "chưa hỏi = chưa đồng ý". `ON CONFLICT` ghi cả `khuyen_mai`. ~6 dòng.
- **Phản biện nhỏ:** Apple 4.5.4 còn đòi **tắt được trong App** — App gửi lại `khuyen_mai: false` là đủ, POS không cần cửa mới.
- **B:** bảng đồng ý riêng theo khách (như `pos_kh_dong_y`) — đồng ý theo KHÁCH thay vì theo MÁY; nhiều dòng hơn, lệch với "một công tắc trên máy".
  Loại.
- Hợp đồng `HOP_DONG_API_KH.md`: dòng `POST /thiet-bi` + "Ghi chú v46" (số lấy lúc gộp) + nhật ký; ghi dạng tin `loai: "khuyen_mai"`. `PHIEN_BAN` tăng.

### P3 · Mục nghiệp vụ `server/thong_bao/` (B1, B3–B6, B8)
| File | Việc | Ước lượng |
|---|---|---|
| `tinh.js` | phép tính THUẦN: kiểm tin (tiêu đề ≤ 50, nội dung ≤ 150 bằng `demKyTu` của quang-cao.js, không ký tự điều khiển, `dich` ∈ danh sách trắng), kiểm "gửi tới", giờ im lặng (`trongGioIm(luc, tu, den)` qua nửa đêm, `lui(luc)` → giờ kết thúc), nền tảng của máy (`nenTang`), kiểm cài đặt, mẫu nhanh | ~90 |
| `duLieu.js` | đọc / ghi CSDL: cài đặt, tạo / sửa / huỷ tin, đếm người nhận (xem trước), giành tin tới giờ, lập danh sách người nhận có trần / ngày, giành từng người nhận, ghi kết quả, danh sách Đã hẹn / Đã gửi | ~160 |
| `duong.js` | route `/api/pos/thong-bao` (dưới) + `chayNhip(luc)` + `batNhip()` | ~110 |
| `nang_cap/076_thong_bao_km.js` | 3 bảng + 1 cột + quyền mới (dưới) | ~45 |

**Route** (mọi route `authenticate` + `checkPermission('gui_thong_bao_khach')` — chủ quán luôn qua; nhân viên / quản lý chưa bật → 403):
`GET /` (cài đặt + hạng + món để chọn + mẫu) · `POST /xem-truoc` (số khách / số máy / theo nền tảng / số bị bỏ vì đủ trần) · `POST /thu` (gửi thử) ·
`POST /` (gửi ngay hoặc hẹn) · `GET /tin?loai=hen|da_gui` · `PUT /tin/:id` · `POST /tin/:id/huy` · `PUT /cai-dat` (Q5).

**Bảng mới (chỉ THÊM, tiền tố `tb_` như 047 — ngoại lệ §2 đã duyệt 01.12):**
- `tb_km_tin`: id, tieu_de, noi_dung, dich, ma_mon, gui_toi (JSON: `{ kieu: 'tat_ca' | 'hang' | 'lau_chua_mua', hang_id?, so_ngay? }`), hen_luc,
  trang_thai (`hen` · `dang_gui` · `xong` · `huy` · `lo_gio`), tao_boi, tao_luc, sua_boi, sua_luc, bat_dau_luc, xong_luc, so_khach, so_bo_qua.
- `tb_km_nhan`: id, tin_id, khach_id, ngay (ngày VN), trang_thai (`cho` · `dang` · `xong`), so_may, so_thanh_cong, loi; UNIQUE (tin_id, khach_id).
  Vừa là danh sách người nhận, vừa là sổ đếm trần / ngày, vừa là khoá chống gửi hai lần.
- `tb_km_cai_dat` (một dòng id = 1): toi_da_ngay, gio_im_tu, gio_im_den, sdt_thu, bat_lai_luc, sua_boi, sua_luc. **KHÔNG để trong `pos_settings`**: cửa
  `PUT /api/pos/settings` (`server/routes/settings.js:144`) ghi được MỌI khoá chỉ với quyền `manage_settings` → quản lý sẽ nới được trần / giờ im lặng
  (soát kế hoạch bắt).

**Luồng gửi — mỗi tin chỉ gửi MỘT lần (B6):**
1. **Giành tin:** `UPDATE tb_km_tin SET trang_thai = 'dang_gui', bat_dau_luc = ? WHERE id = ? AND trang_thai = 'hen' AND hen_luc <= ?` → chỉ đi tiếp khi
   `changes === 1`. Hai nhịp / hai máy chủ (Render lúc đổi bản có 2 máy chạy cùng lúc) → chỉ một bên giành được.
2. **Lập danh sách** bằng MỘT câu `INSERT INTO tb_km_nhan … SELECT …` — chọn khách có ≥ 1 máy `khuyen_mai = 1`, khách còn tài khoản (không `XOA-`),
   khớp "gửi tới", **và số tin đã nhận hôm nay < toi_da_ngay** (đếm ngay trong câu) — một câu là nguyên tử, hai tin chạy cùng lúc không vượt trần.
   Ghi `so_khach`, `so_bo_qua`.
3. **Gửi từng khách:** việc quảng cáo trong hàng đợi lấy dòng `cho` kế tiếp, giành nó (`UPDATE … SET trang_thai = 'dang' WHERE id = ? AND trang_thai =
   'cho'`, `changes === 1`), gửi qua `guiCacMay` tới máy `khuyen_mai = 1` của khách (đọc máy LÚC GỬI), ghi kết quả → `xong`. Hết dòng `cho` → tin `xong`.
4. **Máy chủ khởi động lại giữa chừng:** dòng `cho` còn lại được nhịp sau (bất kỳ máy chủ nào) gửi tiếp; dòng `dang` (đang gửi dở đúng lúc tắt) KHÔNG gửi
   lại — chọn "thà thiếu một tin còn hơn gửi đôi". Tin `dang_gui` không còn dòng `cho` → `xong`.

**Nhịp (B6):** `batNhip()` gọi từ `server/index.js` SAU `initDatabase`: chạy `chayNhip(getNow())` ngay lúc khởi động rồi mỗi 60 giây. `chayNhip`:
tin `hen` tới giờ → giành và gửi; tin quá giờ hơn **X phút** (Q3) → `lo_gio` (không gửi, chủ quán gửi lại tay); tin `dang_gui` còn dòng `cho` → gửi tiếp.
Tin hẹn tới giờ mà đang trong giờ im lặng (vd máy chủ thức dậy lúc 21:10 cho tin 20:55) → lùi sang 08:00, không gửi. Bài thử gọi thẳng `chayNhip(luc)`
với giờ giả (tất định), không chờ đồng hồ thật. Không có nhịp nào chạy trong bài thử khác (không ai gọi `batNhip`).
**Render free ngủ khi vắng** → nhịp không chạy khi máy ngủ; lúc thức dậy thì gửi bù / lỡ giờ. **Hẹn giờ ĐÚNG giờ cần Render Starter** (bạn nâng 10.12).

**Gửi ngay trong giờ im lặng (B5):** `POST /` gửi ngay mà đang 21:00–08:00 → máy chủ trả 409 `GIO_IM_LANG` kèm `hen_goi_y: '<ngày>T08:00:00'`; màn hỏi
"Đang giờ im lặng — hẹn sang 08:00?" → bấm Đồng ý thì gửi lại dạng hẹn. Tin hẹn đặt vào giờ im lặng → máy chủ tự lùi sang giờ kết thúc và báo lại giờ mới.

**Trần / ngày (B5):** mặc định 1, cài 1–3. Xem trước báo "N khách đã đủ tin hôm nay — sẽ bỏ qua". Tin "đơn sẵn sàng" KHÔNG đi qua bảng này nên không bị
đếm, không bị giờ im lặng chặn (đường `donXong` không đổi).

**Nền tảng (B4) — đo được gì:** từ `tb_thiet_bi` chỉ biết: `apns` = **App iPhone**; Web Push theo tên dịch vụ đẩy: `web.push.apple.com` = **trình duyệt
Apple (Safari iPhone / Mac)**, `fcm.googleapis.com` = **Chrome (Android hoặc máy tính — KHÔNG tách được)**, `mozilla` = Firefox, `notify.windows.com` =
Edge. Màn hiện: "App iPhone · Web trên iPhone/Mac · Web Chrome/Android · Khác". `ten_may` do App tự đặt nên không dùng để đếm.

**Lượt mở (B7):** **KHÔNG làm đợt này** — cần App báo về POS qua một cửa `/api/kh` mới + sửa App iPhone / App web. Đề xuất việc sau (Q6).

- **B (gọn hơn, loại):** không dùng `tb_km_nhan`, chỉ đánh dấu tin `xong` rồi gửi cả loạt trong bộ nhớ — mất tin khi máy chủ khởi động lại giữa chừng và
  không đếm được trần / ngày một cách nguyên tử. Không đạt B5, B6.

### P4 · Quyền (B8) — `danhSachQuyen.js` + bước 076
- Thêm MỘT dòng `q('gui_thong_bao_khach', 'App khách hàng', 'Gửi tin khuyến mãi cho khách', 'Quản lý › Gửi thông báo khách: soạn, gửi thử, gửi / hẹn, huỷ', 0, 0)`.
- Bước 076: `INSERT OR IGNORE pos_permissions` owner 1 · manager 0 · staff 0 (khuôn bước 013) — không đè cấu hình chủ quán đã chỉnh.
- Màn "Ai được làm gì" tự hiện ô mới (vẽ theo danh sách — không sửa `Settings.jsx`).

### P5 · Màn quầy (B7) — `client/src/pages/ThongBaoKhach/`
- **A (chọn):** `index.jsx` (4 thẻ: Soạn · Đã hẹn · Đã gửi · Cài đặt) · `Soan.jsx` (mẫu nhanh, đếm ký tự, chọn nơi mở / món, gửi tới + số khách / máy,
  xem trước màn khoá, Gửi thử cho tôi, Gửi ngay / Hẹn giờ) · `DanhSach.jsx` (Đã hẹn + Đã gửi dùng chung một danh sách, khác cột / nút) · `CaiDat.jsx` ·
  `tinh.js` (hàm thuần: đếm ký tự, mẫu nhanh, chữ nền tảng — bài thử gọi thẳng bằng node, không cần Chromium) · `thong_bao_khach.css` (390 px không tràn).
  Gọi máy chủ qua `utils/api.js` (thêm nhóm hàm `thongBaoKhach`). `App.jsx` thêm route `/thong-bao-khach` bọc quyền; `QuanLy/menu.js` thêm MỘT nút
  "Gửi thông báo khách" trong nhóm Khuyến mãi, quyền `gui_thong_bao_khach`. Build `client/dist`. ~430 dòng.
- **B:** đặt trong thẻ Cài đặt › App khách hàng (`Settings.jsx`, 2.040 dòng) — làm file to thêm, trái "Vào từ Quản lý (một chỗ)". Loại.
- Sửa tin hẹn = mở tin đó trong thẻ Soạn (đổ sẵn nội dung), bấm Lưu → `PUT /tin/:id` (chỉ khi còn `hen`; đã bắt đầu gửi → 409 `TIN_DA_GUI`).

### Tổng dòng (ước lượng)
| Phần | Code | Thử |
|---|---|---|
| server (P1–P4 + index.js + thietBi.js) | ~400 | |
| client (P5 + api.js + App.jsx + menu.js) | ~430 | |
| `cong_cu/thu_THONGBAOKM1.js` (mới) | | ~600 |
| sửa danh sách trắng `thu_QUYENRA1.js` (KHOA_CHOT) + `thu_GIAODIEN2.js` (BANG) + `thu_THONGBAO1.js` nếu cột mới chạm ca | | ~10 |
| **Cộng** | **~830** (ngân sách 450) | **~610** (ngân sách 600) |

Vượt ngân sách code gần gấp đôi — phần lớn là màn quầy 4 thẻ. Cách cắt ở Q8.

---

## 3. Bài thử — ánh xạ 1-1 với Nghiệm thu

Bài mới `cong_cu/thu_THONGBAOKM1.js` (khuôn `thu_THONGBAO1.js`: CSDL thật trên file tạm, APNs GIẢ + Web Push GIẢ trên 127.0.0.1, không gọi Apple /
Google thật — đúng mục Cấm). Thêm vào `kiem_tra_truoc_khi_giao.js` bằng `chayBaiThat(...)`. **Mọi ca dưới đây tất định** (giờ truyền vào, không đồng hồ
thật) → đếm vào `SỐ CA`. **Phần tĩnh đỏ trên gốc** (cổng GitHub không có Chromium): mọi ca [T] đọc file / gọi hàm thuần, đỏ trên gốc vì chưa có file.

| Nghiệm thu | Ca |
|---|---|
| B1 | T1 `server/thong_bao/{duong,tinh,duLieu}.js` có, `/api/pos/thong-bao` mount trong index.js · T2 mục mới KHÔNG có `http2.connect` / `generateRequestDetails` / `canGo` riêng (chỉ gọi `guiCacMay`) · G1 **tin "đơn sẵn sàng" không đổi**: chạy lại đúng kịch bản nút "Xong" → APNs giả nhận đúng thân cũ, `tb_da_gui` một dòng (và `thu_THONGBAO1.js` cũ vẫn xanh) |
| B2 | G2a máy đăng ký KHÔNG có `khuyen_mai` → không nhận tin ưu đãi · G2b `khuyen_mai: true` → nhận · G2c đang true, App gửi lại không có → về 0, không nhận · G2d `khuyen_mai: "co"` → 400 · G2e `cho_phep` cũ chỉ `{ don_san_sang }` vẫn 200 (App cũ không gãy — K5) · T3 hợp đồng có `khuyen_mai` + `loai: "khuyen_mai"`; `thu_HOPDONG_KH.js` xanh |
| B3 | G3a tiêu đề 50 ký tự → qua; 51 → 400 · G3b nội dung 150 / 151 · G3c `dich` lạ → 400 · G3d `mon` + mã món không có → 400; mã có → qua · G3e chữ có xuống dòng / ký tự điều khiển → 400 · G3f thân APNs / Web giả nhận đúng `loai: "khuyen_mai"`, `dich`, `ma_mon` |
| B4 | G4a "tất cả" = đúng tập khách có máy đồng ý · G4b theo hạng: chỉ khách có hạng hiện tại (còn hạn) là hạng đó; hạng đã hết hạn → không (hạng từ dữ liệu, ca có hạng thứ 3 tự thêm) · G4c lâu chưa mua N ngày: ca đúng N ngày / N−1 ngày · G4d khách đã xoá tài khoản (`XOA-`) có máy cũ → không nhận · G4e xem trước: số khách / số máy / theo nền tảng khớp số máy giả nhận được |
| B5 | G5a trần 1: tin thứ 2 cùng ngày → khách bỏ qua (đúng ngưỡng) · G5b trần 2: tin thứ 2 qua, thứ 3 bỏ (trên ngưỡng) · G5c ngày VN mới → được nhận lại · G5d xem trước báo đúng số bị bỏ · Tg giờ im lặng (hàm thuần): 20:59 ngoài · 21:00 trong · 07:59 trong · 08:00 ngoài · G5e gửi ngay lúc 21:30 → 409 `GIO_IM_LANG` + `hen_goi_y` 08:00 hôm sau; 07:30 → 08:00 cùng ngày · G5f hẹn 22:00 → lưu 08:00 · G5g tin "đơn sẵn sàng" lúc 22:00 vẫn gửi, không đếm vào trần · G5h cài `toi_da_ngay` 0 / 4 → 400 |
| B6 | G6a hai `chayNhip` cùng lúc (Promise.all) → mỗi máy nhận ĐÚNG 1 tin · G6b khởi động: tin quá giờ ≤ X phút → gửi bù; > X phút → `lo_gio`, không máy nào nhận · G6c tin `dang_gui` còn dòng `cho` (giả lập tắt giữa chừng) → nhịp sau gửi nốt, dòng `dang` không gửi lại · G6d huỷ trước giờ → tới giờ không gửi · G6e huỷ / sửa tin đã bắt đầu gửi → 409 · G6f hẹn trong quá khứ → 400 · T4 `index.js` gọi `batNhip` SAU `initDatabase` |
| B7 | T5 `client/src/pages/ThongBaoKhach/` có 4 thẻ đúng tên; mọi gọi máy chủ qua `api.js` (bánh cóc fetch không tăng) · T6 `menu.js`: nút "Gửi thông báo khách" → `/thong-bao-khach`, quyền `gui_thong_bao_khach` (gọi `luoiQuanLy` thật) · T7 hàm thuần `ThongBaoKhach/tinh.js`: đếm ký tự khớp máy chủ (ca chữ Việt tổ hợp + biểu tượng), mẫu nhanh đủ ngưỡng · G7a gửi thử: tới máy của SĐT nhận thử, không ghi `tb_km_nhan`, không đếm trần · G7b chưa có máy → 409 `CHUA_CO_MAY_THU` (màn nói cách đăng ký) · G7c Đã gửi trả số máy / thành công / lỗi đúng · `--day-du` (băm dist = src) |
| B8 | G8a nhân viên → 403 `PERMISSION_DENIED` `required_permission: gui_thong_bao_khach` trên MỌI route · G8b quản lý mặc định → 403; bật ô → 200 (K5) · G8c chủ quán luôn 200 · G8d kho mới: owner 1 · manager 0 · staff 0; chạy lại 076 không đè · `thu_QUYENRA1.js` (KHOA_CHOT thêm khoá — danh sách trắng §6.7) xanh |
| B9 | toàn bộ bảng trên + đột biến dưới + `npm test`, build, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` |
| B10 | thử tay chủ quán — ghi 3 thao tác ở báo cáo (máy không kiểm được điện thoại thật → CHƯA KIỂM) |

**Đột biến** (`viec/THONG-BAO-KM-1/dot_bien.py`, mỗi cái một dòng, có đối chứng):
VS-DEM-CHU (đếm `length` thay `demKyTu`) · BV-KHUYEN-MAI (bỏ điều kiện `khuyen_mai = 1`) · VS-KHUYEN-MAI-MAC-DINH (thiếu = 1) · BV-TRAN-NGAY (bỏ đếm trần) ·
VS-TRAN-LE (`<=` thay `<`) · VS-GIO-IM-BIEN (21:00 tính ngoài) · BV-GIANH-TIN (bỏ `AND trang_thai = 'hen'`) · BV-CHANGES (bỏ kiểm `changes === 1`) ·
BV-GIANH-NGUOI (bỏ giành dòng `cho`) · BV-LO-GIO (bỏ mốc X phút) · BV-HUY (huỷ không đổi trạng thái) · BV-XOA-TK (bỏ lọc `XOA-`) · BV-QUYEN (bỏ
`checkPermission`) · VS-UU-TIEN (tin quảng cáo trước tin đơn) · BV-DICH (bỏ danh sách trắng nơi mở).

**Bài thử cũ phải sửa (danh sách trắng — LUAT §6.7, sửa đúng dòng, vẫn so BẰNG, ghi `SỐ CA`):** `thu_QUYENRA1.js` T1c / G1a (KHOA_CHOT thêm
`gui_thong_bao_khach`), `thu_GIAODIEN2.js` A1c (BANG thêm nút). Hai bài này sau sửa sẽ ĐỎ trên gốc (gốc thiếu khoá / nút) → bài sửa thường, không phải
"Bài thử cũ sửa" — máy sẽ chạy bản gốc trên code mới để xác nhận (§6.9) trước khi ghi.

---

## 4. Đường song song phải canh (K4)
1. **Gửi tin "đơn sẵn sàng"** (`donXong` → `guiDon`) đi qua hàm gửi vừa tách → G1 + `thu_THONGBAO1.js`.
2. **Mọi chỗ ghi `tb_thiet_bi.cho_phep`:** chỉ `ghiMay` (grep) — cột `khuyen_mai` ghi cùng chỗ; chỗ gỡ máy (`canGo` trong hàm dùng chung, `DELETE /thiet-bi`)
   không cần đổi.
3. **Mọi đường tới "gửi một tin quảng cáo":** gửi ngay · nhịp hẹn giờ · khởi động gửi bù · gửi tiếp sau khởi động lại · gửi thử — cả năm đều đi qua
   `guiCacMay` và đọc máy `khuyen_mai = 1` LÚC GỬI; bốn đường đầu cùng câu lập danh sách (trần + giờ im lặng + lọc `XOA-`).
4. **Mọi đường đổi trạng thái tin:** huỷ · sửa · giành gửi · lỡ giờ · xong — đều có điều kiện trạng thái cũ trong câu ghi + kiểm `changes`.
5. **Mọi route mới** cùng một `router.use(authenticate, checkPermission(...))` ở đầu file (không route nào sót cổng — G8a đi hết danh sách route).
6. **Công tắc `tb_bat` tắt** → không gửi tin quảng cáo nào (cả nhịp hẹn): tin tới giờ lúc công tắc tắt → xử lý theo Q4 (đề xuất: lỡ giờ, không gửi).

## 5. Luồng hợp lệ phải KHÔNG bị chặn (K5)
- App iPhone / App web bản cũ gửi `cho_phep: { don_san_sang }` hoặc không gửi `cho_phep` → vẫn 200, vẫn nhận tin đơn (G2e).
- Khách chưa đồng ý ưu đãi vẫn nhận tin "đơn sẵn sàng" (G1, G2a).
- Tin "đơn sẵn sàng" trong giờ im lặng và khi khách đã đủ trần quảng cáo (G5g).
- Quản lý được chủ quán bật ô → làm được mọi việc của màn (G8b); chủ quán không cần bật (G8c).
- Hai tin khác nhau cùng giờ, trần 2 → khách nhận cả hai (G5b).
- Tin hẹn đúng 08:00 (biên giờ im lặng) → gửi (Tg 08:00 ngoài).

---

## 6. Ngoài Phạm vi / Phát hiện
- `server/utils/xoaTaiKhoan.js`: xoá tài khoản không gỡ máy nhận tin — việc này tự lọc `XOA-` ở câu chọn người nhận; nên gỡ máy tận gốc ở việc sau.
- `server/routes/backup.js`: xem Q7.
- Thư cho App KH + App iPhone: chat soạn (phiếu dặn) — kế hoạch ghi sẵn dạng tin ở P2 để chat chép.

---

## 7. Sửa sau soát kế hoạch (agent phụ chỉ đọc, 08.12) — mục này THẮNG chỗ cũ ở trên nếu lệch

Đã kiểm lại bằng code: `settings.js:144` (PUT ghi mọi khoá với `manage_settings`), `registrations.js:37` (xoá hẳn dòng khách), `thietBi.js:73` (công tắc
tắt → POST /thiet-bi 404), `thongBao.js:18, 48-58, 132-134` (hàng 200 việc, tuần tự, đầy thì bỏ tin đơn).

1. **Một đường gửi, không hai.** "Gửi ngay" = tạo tin với `hen_luc = bây giờ` rồi gọi cùng `chayNhip` → cùng câu giành tin. **Giành tin + lập danh sách
   người nhận trong MỘT giao dịch** (`trongGiaoDich`): không còn trạng thái "đang gửi mà không có người nhận" khi máy chủ tắt giữa hai câu.
2. **Hàng đợi:** làn quảng cáo RIÊNG, không tính vào trần 200 của tin đơn; mỗi việc = MỘT khách, gửi xong khách đó mới xếp khách kế (lấy dòng `cho` kế
   tiếp từ CSDL). `chayHang` luôn lấy tin đơn trước → tin đơn chen vào giữa hai khách, không bao giờ bị bỏ vì quảng cáo làm đầy hàng.
3. **Người nhận:** `JOIN pos_customers` (khách bị xoá hẳn bởi dọn thử / huỷ đăng ký không còn dòng → không nhận) **và** `phone NOT LIKE 'XOA-%'` (dùng
   `TIEN_TO` của xoaTaiKhoan.js). Gửi theo hạng: tính hạng bằng `hangNhieuKhach` + `isTierUsable` trong JS, đưa danh sách SĐT vào câu ghi bằng MỘT tham
   số `json_each(?)` (không vướng trần số biến của SQLite); câu đếm trần vẫn nguyên tử.
4. **Gửi tiếp sau khởi động lại:** dòng `cho` còn lại chỉ gửi khi (a) ngoài giờ im lặng — trong giờ im lặng thì chờ tới giờ kết thúc; (b) còn cùng ngày VN
   với `ngay` của dòng và chưa quá X phút (Q3) tính từ lúc tin bắt đầu gửi — quá thì dòng thành `lo_gio`, không gửi (không lấn trần ngày hôm sau).
5. **Nơi mở (Q2):** không dùng thẳng `DICH` của quang-cao.js (có `tracnghiem`, thiếu `vi`) — danh sách trắng riêng trong `thong_bao/tinh.js`, cùng TÊN với
   banner cho phần trùng.
6. **Rút lại đồng ý khi công tắc tắt (thêm Q9):** công tắc tắt thì App không gửi được `khuyen_mai: false` (cửa 404) → lúc bật lại, máy cũ vẫn mang `1`.
   Cách làm (không đụng settings.js ngoài Phạm vi): mỗi nhịp đọc `tb_bat`; thấy chuyển tắt → bật thì ghi `bat_lai_luc` vào `tb_km_cai_dat`; câu chọn
   người nhận chỉ lấy máy `luc_dung > bat_lai_luc` (lệch tối đa một nhịp 60 giây). Cột `luc_dung` có sẵn, `ghiMay` ghi mỗi lần App báo.
7. **Tên quyền** đổi thành "Gửi tin khuyến mãi cho khách" — tránh trùng tên với công tắc "Gửi thông báo cho khách" (CaiDat/ThongBaoKhach.jsx). B10 (1)
   "bật Gửi thông báo cho khách" = công tắc có sẵn ở Cài đặt › App khách hàng.

**Ca thử thêm (vào bảng mục 3):**
- B3/B9: G3g `gui_toi` hạng không có / thiếu `hang_id` → 400; `so_ngay` 0 / 366 → 400, 1 / 365 qua; kiểu lạ → 400.
- B5: G5i giờ im lặng tự đặt 22:00–07:00: 21:59 ngoài · 22:00 trong · 06:59 trong · 07:00 ngoài; giờ sai dạng / từ = đến → 400 · G5j quản lý CÓ quyền gửi
  mà `PUT /cai-dat` → 403 (Q5) · G5k nhịp thức dậy 21:10 với tin hẹn 20:55 → không gửi, lùi 08:00 · G5l dòng `cho` còn lại lúc 23:00 → không gửi tới 08:00;
  sang ngày mới / quá X phút → `lo_gio`, không đếm trần hôm sau.
- B6/B7: G6g sửa tin hẹn thành công → nội dung MỚI là thứ máy giả nhận · G6h sửa giờ vào giờ im lặng → lưu giờ kết thúc · G6i không có dòng tin `dang_gui`
  nào thiếu người nhận sau khi giao dịch giành + lập danh sách bị ném lỗi giữa chừng (rollback → tin còn `hen`).
- B1: G1b một tin quảng cáo tới 300 khách giả đang chạy, bấm "Xong" một đơn → tin đơn tới máy giả TRƯỚC khi quảng cáo xong, không có `hang_doi_day`
  (giết đột biến VS-UU-TIEN, thêm BV-LAN-RIENG: xếp quảng cáo vào hàng 200).
- B4: G4f khách bị xoá hẳn dòng `pos_customers` còn máy trong `tb_thiet_bi` → không nhận (đột biến BV-JOIN-KHACH).
- Q9: G9a máy `khuyen_mai = 1` báo lần cuối TRƯỚC lúc bật lại công tắc → không nhận; App báo lại sau lúc bật → nhận.
- B7 tĩnh: T8 `App.jsx` route `/thong-bao-khach` bọc `CanQuyen quyen="gui_thong_bao_khach"` · T9 CSS màn có `max-width: 100%` / không bề rộng cố
  định > 390 px (chỉ tĩnh — "không tràn" thật trên 390 px và khung xem trước màn khoá: **CHƯA KIỂM** bằng máy ở cổng không Chromium, chủ quán thử tay B10).

---

## 8. Bổ sung từ chat POS 08.12 (thư chat App iPhone + App KH, chat đã khớp code main) — mục này THẮNG chỗ cũ nếu lệch

1. **Dạng tin APNs khuyến mãi = đúng khuôn `guiDon`** (`server/utils/thongBao.js:101`): `{ aps: { alert: { title, body }, sound: "default" }, loai:
   "khuyen_mai", <nơi mở> }`. **KHÔNG `content-available`, KHÔNG `badge`.** Trường riêng (`loai`, nơi mở) nằm NGOÀI `aps`. Web Push cùng tên trường:
   `{ tieu_de, noi_dung, loai: "khuyen_mai", <nơi mở> }` (khuôn `thongBao.js:102`). Tên trường nơi mở: thư App ghi `mo` — nếu bạn đồng ý Q2 thì dùng
   `dich` + `ma_mon` như banner, máy báo lại chat để thư App sửa theo; không đồng ý Q2 thì giữ `mo` như phiếu. Hợp đồng ghi đúng một dạng.
2. **Không dữ liệu nhạy cảm trong tin:** màn Soạn có dòng nhắc cố định "Không ghi số dư, số điện thoại, mật khẩu vào tin". Máy chủ gửi NGUYÊN chữ chủ
   quán soạn cho mọi người nhận — KHÔNG chèn tên / SĐT / số dư / điểm / mã của từng khách (không có chỗ thay `{...}` như tin đơn). Cùng một thân tin
   cho mọi máy.
3. **Đồng ý (B2) giữ nguyên đề xuất:** App KH bật MỘT công tắc chung → gửi cả `don_san_sang` và `khuyen_mai`. Câu xin phép App đề xuất: "Nhận thông báo
   khi đơn sẵn sàng, ưu đãi, quà tặng và món mới của Tứ Quý Đường. Tắt lúc nào cũng được." (có chữ "ưu đãi, món mới" như B2 đòi). Máy đăng ký trước khi
   App có câu này (chưa gửi `khuyen_mai`) = KHÔNG nhận tin khuyến mãi. Hợp đồng ghi câu này là câu App dùng (POS không kiểm được App hiện câu gì).

**Ca thử thêm:**
- G3h thân APNs giả nhận: khoá `aps` có ĐÚNG `alert` + `sound` (so BẰNG danh sách khoá — không `content-available`, không `badge`); `loai` + nơi mở ở
  cấp ngoài, không nằm trong `aps`; thân Web Push giả (giải mã) có đúng bộ khoá `tieu_de, noi_dung, loai, <nơi mở>` (so BẰNG).
- G3i hai khách khác nhau nhận thân tin GIỐNG HỆT nhau (không chèn dữ liệu riêng); tin có chữ `{ma}` / `{ten}` được gửi nguyên chữ, không bị thay.
- T10 tĩnh: màn Soạn có câu nhắc "Không ghi số dư, số điện thoại, mật khẩu" (đỏ trên gốc vì chưa có màn).
- T3 (đã có) thêm: hợp đồng ghi `loai: "khuyen_mai"`, không `badge` / `content-available`, và câu xin phép App.
- Đột biến thêm: VS-APS-BADGE (thêm `badge: 1` vào `aps`) · VS-TRUONG-TRONG-APS (dời `loai` vào trong `aps`) · VS-CHEN-TEN (thay `{ten}` bằng tên khách).

---

## Câu hỏi cho chủ quán (mỗi câu có đề xuất — trả "đồng ý đề xuất" là đủ)

**Q1 · "Gửi thử cho tôi" gửi tới máy nào?** Tài khoản nhân viên trong POS không có số điện thoại, nên máy không biết điện thoại nào là "của bạn".
→ **Đề xuất:** thẻ Cài đặt có ô **"SĐT nhận tin thử"** (tối đa 3 số). Bạn đăng nhập App web bằng SĐT đó và bật nhận tin; bấm "Gửi thử" là tin tới mọi
máy đã đồng ý của các SĐT này. Chưa có máy → màn nói: "Mở App trên điện thoại bằng SĐT …, bật Nhận thông báo, rồi thử lại".

**Q2 · Nơi mở khi khách chạm tin — đặt tên thế nào?** Phiếu ghi `trang_chu, menu, mon:<mã>, vi, uu_dai`; nhưng banner "Quảng cáo trên App" đã dùng
`dich` = `'' / menu / mon / uudai / tracnghiem` + `ma_mon`, App đã biết mở các chỗ này.
→ **Đề xuất:** dùng ĐÚNG tên của banner (`dich` + `ma_mon`) cho đồng bộ (trang chủ = `''`), thêm `vi` (Ví) là nơi mới; bỏ `tracnghiem` khỏi đợt này
nếu bạn không cần. App chỉ phải học thêm một chỗ (`vi`).

**Q3 · Máy chủ thức dậy muộn thì tin hẹn còn gửi bù trong bao lâu?**
→ **Đề xuất: 30 phút.** Trễ hơn 30 phút → "Lỡ giờ — không gửi", hiện ở Đã hẹn, bạn bấm gửi lại tay. (Tin "Món mới 15:00" tới lúc 17:00 dễ sai ngữ cảnh.)

**Q4 · Tin đã hẹn mà công tắc "Gửi thông báo cho khách" đang TẮT lúc tới giờ?**
→ **Đề xuất:** không gửi, đánh dấu "Lỡ giờ — công tắc đang tắt" (giống Q3). Không tự gửi khi bật lại.

**Q5 · Ai sửa được thẻ Cài đặt (số tin / ngày, giờ im lặng, SĐT nhận thử)?**
→ **Đề xuất:** chỉ chủ quán (quản lý được bật quyền vẫn soạn / gửi được, nhưng không nới trần). Không cần PIN.

**Q6 · Lượt mở tin:** cần App báo về POS (cửa mới + sửa hai App).
→ **Đề xuất:** KHÔNG làm đợt này; màn Đã gửi hiện số máy gửi được / lỗi / máy bị gỡ. Làm lượt mở ở việc sau nếu bạn cần.

**Q7 · Sao lưu:** bảng tin mới không có trong sao lưu Excel (file `backup.js` ngoài Phạm vi). Khôi phục bản cũ mà có bảng này còn có thể làm "sống lại"
tin hẹn đã gửi.
→ **Đề xuất:** cho thêm `server/routes/backup.js` vào Phạm vi (khoảng 3 dòng): bảng tin vào sao lưu để xem, và nằm trong danh sách KHÔNG ghi đè khi
khôi phục (như `tb_da_gui`). Không đồng ý thì máy để nguyên, ghi Phát hiện.

**Q8 · Vượt ngân sách (~830 dòng code so với 450).** Phần máy chủ (~400) gần như không cắt được nếu giữ đủ luật trần / giờ im lặng / không mất tin. Màn
quầy 4 thẻ là ~430.
→ **Đề xuất:** giữ đủ 4 thẻ như demo (chấp nhận ~830). Nếu bạn muốn gọn: (a) bỏ "sửa tin hẹn" — chỉ huỷ rồi soạn lại (bớt ~40) — **trái B7 "sửa / huỷ trước giờ"**, cần bạn đổi phiếu; (b) gộp Đã hẹn + Đã gửi
thành một thẻ "Tin" có lọc (bớt ~30) — cũng đổi bố cục 4 thẻ của B7. Mình KHÔNG khuyên cắt.

**Q9 · Khách tắt nhận ưu đãi đúng lúc công tắc "Gửi thông báo cho khách" đang TẮT** — App không báo được về POS (cửa đang đóng), nên khi bạn bật lại,
máy đó vẫn bị coi là "đồng ý".
→ **Đề xuất:** POS ghi lúc bạn bật lại công tắc; tin khuyến mãi chỉ gửi tới máy mà App đã báo lại SAU lúc đó (App báo lại mỗi lần khách mở App). Tin
"đơn sẵn sàng" không đổi.

Ngoài ra (không cần trả lời, máy làm theo nếu bạn không nói khác): "khách lâu chưa mua N ngày" tính cả khách **chưa từng mua** mà tài khoản đã tạo ≥ N ngày;
N từ 1 đến 365, mặc định 30. Gửi theo hạng: chọn MỘT hạng / tin, chỉ khách có hạng HIỆN TẠI (còn hạn) là hạng đó — dùng lại `hangNhieuKhach` + `isTierUsable` có sẵn.
