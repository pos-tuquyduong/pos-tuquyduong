# THONG-BAO-1 — kế hoạch (chờ chủ quán duyệt)

**Lời thường:** quầy bấm "Xong" một đơn App khách tự đến lấy → máy chủ POS gửi MỘT tin "Đơn đã sẵn sàng" tới mọi điện thoại khách đã
đăng ký (iPhone qua Apple, trình duyệt qua Web Push). Gửi chạy nền SAU khi đã trả lời quầy — nút "Xong" không chậm thêm, gửi hỏng không
làm hỏng nút. Công tắc mặc định TẮT. Khoá Apple / VAPID chỉ nằm ở biến môi trường Render.

## 0. Code đã đọc (lượt này)
- Móc duy nhất: `server/routes/kh/quay.js:33-44` `doiBuoc('xong')` → `donApp.doiTienTrinh` (`server/utils/donApp.js:566-578`, câu UPDATE có
  điều kiện `tien_trinh_quay = 'dang_lam'`, trả `changes === 1` → bấm lại / hai máy chỉ một lần true).
- Đơn có giao đi tới `dang_lam` qua `giaoHang.nhanDon` (`giaoHang.js:576`) → bấm "Xong" đơn giao VẪN trả true → phải lọc bằng `pos_giao_chuyen`.
- Đơn chỉ thẻ / nạp ghi sẵn `tien_trinh_quay = 'xong'` lúc giữ khoá (INSERT `donApp.js:358-359`, giá trị chọn ở `:390`) — không qua móc, không gửi (đúng ý).
- Cổng khách `server/routes/kh/index.js`: `router.use(xacThucKhach)` ở dòng ~215 (file), cửa lạ → `KHONG_TIM_THAY` 404 ở cuối; lỗi qua
  `loi.js` (`bao`, `thanLoi`, `loiMayChu`).
- Giới hạn lượt trong bộ nhớ có sẵn: `maKhach.giuLuotBoNho` (`maKhach.js:83`).
- Cài đặt quán: `PUT /api/pos/settings` ghi mọi khoá vào `pos_settings` (`settings.js:114-205`, quyền `manage_settings`).
- Sao lưu: `backup.js` BACKUP_TABLES (có `boCot` bỏ cột bí mật, khuôn `pos_customers.mat_khau_bam`); `thu_SAOLUU2.js` D2c bắt mọi bảng mới
  phải có mặt trong BACKUP_TABLES.
- Khuôn biến môi trường chỉ cho bài thử: `payos.js:3,39` `PAYOS_BASE_URL`.
- Bước nâng cấp cuối: `042_hao_hut.js` → bước mới `043_thong_bao.js` (khớp Phạm vi `server/nang_cap/*_thong_bao.js`; XOA-TK-1 chạy song
  song có thể cũng lấy 043 — chat đổi số lúc gộp như phiếu dặn).

## 1. Ngoại lệ LUAT §2 cần chủ quán duyệt (một dòng)
**Bảng máy nhận thông báo ở nhờ máy chủ POS** (luật §2 xếp "đăng ký nhận thông báo" vào kho nhỏ App KH; App chưa có máy chủ tới KH-TACH-1):
hai bảng tiền tố riêng `tb_` (khuôn `nd_` của /api/nd), không khoá ngoại sang bảng POS ngoài `khach_id` số, tách đi được nguyên khối khi App có máy chủ.

## 2. Các phần — phương án A / B

### P1. Bảng (`server/nang_cap/043_thong_bao.js`, ~25 dòng)
- `tb_thiet_bi (id, khach_id, loai CHECK IN ('apns','web'), dia_chi /*token APNs hoặc endpoint*/, p256dh, auth, ten_may, cho_phep DEFAULT 1,
  luc_tao, luc_dung)` + `UNIQUE(loai, dia_chi)` (gộp trùng + chuyển chủ) + chỉ mục `(khach_id, luc_dung)`.
- `tb_da_gui (id, ma_don, loai_tin, luc, so_may, so_thanh_cong, loi)` + `UNIQUE(ma_don, loai_tin)` = **khoá chống trùng VÀ nhật ký gửi** (một bảng
  làm cả hai). Không cột token / nội dung.
- A: hai bảng trên. B: thêm bảng nhật ký riêng từng máy. → **A** (ít hơn; nhật ký theo ma_don đủ cho A3).

### P2. Khoá (`server/utils/khoaThongBao.js`, ~45 dòng)
- MỘT module đọc `APNS_KHOA_P8, APNS_KEY_ID, APNS_TEAM_ID, APNS_BUNDLE_ID, APNS_MOI_TRUONG, VAPID_KHOA_CONG_KHAI, VAPID_KHOA_BI_MAT, VAPID_LIEN_HE`
  (+ `APNS_MAY_CHU` CHỈ cho bài thử, khuôn `PAYOS_BASE_URL`). Trả `{ apns: {...}|null, web: {...}|null }`; thiếu → null + `console.warn` MỘT lần /
  loại (không in giá trị). Ký JWT APNs ES256 (`jsonwebtoken`, header `kid`, claim `iss`, `iat`), giữ lại 50 phút (Apple cấm ký lại < 20 phút).

### P3. Gửi (`server/utils/thongBao.js`, ~170 dòng)
- `donXong(idDonApp)`: đọc đơn (ma, phone, so_hd, có `pos_giao_chuyen` không) → bỏ nếu có giao / công tắc tắt / không khách →
  `INSERT OR IGNORE INTO tb_da_gui (ma_don, 'don_xong', …)`; `changes === 1` mới xếp hàng đợi. Hàng đợi trong bộ nhớ, gửi tuần tự,
  `TOI_DA_HANG_DOI = 200`, `HET_GIO_GUI_MS = 5000`, `GUI_TOI_DA_MOI_GIAY = 20` (hằng có tên). Mọi lỗi bắt trong hàm, chỉ log `ma_don` + loại máy + mã HTTP.
- APNs: `http2.connect(máy chủ)` POST `/3/device/<token>`, header `authorization: bearer <jwt>`, `apns-topic`, `apns-push-type: alert`;
  thân `{ aps: { alert: { title, body }, sound: 'default' }, loai: 'don_xong', ma_don }`. 410 hoặc `BadDeviceToken` / `Unregistered` → xoá máy.
- Web Push: `web-push.generateRequestDetails` (mã hoá aes128gcm RFC 8291 + VAPID) → tự gửi bằng `fetch(…, { redirect: 'manual', signal: AbortSignal.timeout })`
  (không theo chuyển hướng → không SSRF qua redirect). Thân `{ tieu_de, noi_dung, loai, ma_don }`. 404 / 410 → xoá máy.
- Cập nhật `tb_da_gui.so_may / so_thanh_cong / loi` sau khi gửi xong.
- A: gửi trong `thongBao.js` (một file). B: tách `apns.js` + `webPush.js`. → **A** (một việc "gửi tin", ~170 dòng < 500).

### P4. Móc (`server/routes/kh/quay.js`, +2 dòng)
- Sau `res.json({ success: true })` của `doiBuoc`: `if (buoc === 'xong') thongBao.donXong(id);` (không `await`, hàm tự bắt lỗi).
- A: móc ở quay.js (route, sau khi trả lời quầy — đúng "sau khi trả lời quầy"). B: móc trong `donApp.doiTienTrinh` → chạy TRƯỚC khi trả
  lời quầy, đụng hàm dùng chung. → **A**. `donApp.js` KHÔNG sửa.

### P5. Cửa khách (`server/routes/kh/thietBi.js` mới ~90 dòng + `index.js` +4 dòng + `loi.js` +1 mã)
- Gắn SAU `router.use(xacThucKhach)`: `GET /thiet-bi/khoa-web`, `POST /thiet-bi`, `DELETE /thiet-bi/:id`. Khách = `req.khach.id`, không đọc
  khách từ thân / tham số. Công tắc tắt → 404 `KHONG_TIM_THAY` (đúng câu cửa lạ).
- POST: `loai` ∈ {apns, web}; APNs `token` /^[0-9a-f]{64,200}$/i; Web `endpoint` `https://`, host trong **danh sách trắng dịch vụ đẩy**
  (`fcm.googleapis.com`, `updates.push.services.mozilla.com`, `web.push.apple.com`, `*.notify.windows.com`) — tự nhiên chặn IP / localhost / tên nội bộ;
  `p256dh` base64url giải ra 65 byte bắt đầu 0x04, `auth` giải ra 16 byte; `ten_may` ≤ 60 ký tự. Sai → 400 `YEU_CAU_KHONG_HOP_LE` (mã có sẵn).
  Ghi trong MỘT giao dịch: upsert theo `(loai, dia_chi)` (trùng → cập nhật khoá / tên / `luc_dung` + chuyển `khach_id` sang khách token) → xoá máy
  cũ nhất (theo `luc_dung`) khi khách > `TOI_DA_MAY = 10`. Trả `{ success, id }`.
- DELETE: `DELETE … WHERE id = ? AND khach_id = ?`; `changes !== 1` → 404 `KHONG_TIM_THAY` (máy người khác = như không có).
- `khoa-web`: `{ khoa: <VAPID công khai> | null }`.
- (Bỏ giới hạn lượt POST / DELETE — A1 không đòi; trần 10 máy / khách đã chặn phình bảng. Giới hạn tốc độ của A3 là phía GỬI, P3.)
- A: file mới `thietBi.js` (khuôn `giao.js`, `matKhau.js`). B: viết thẳng trong index.js (đã 380 dòng). → **A**.

### P6. Quầy: công tắc + trạng thái khoá + câu chữ
- Máy chủ: `GET /api/pos/kh/thong-bao` trong `quay.js` (`authenticate` + `checkPermission('manage_settings')`) → `{ apns: bool, web: bool }`.
  Công tắc + câu chữ = khoá `pos_settings` qua `PUT /api/pos/settings` sẵn có: `tb_bat` ('1'/'0', thiếu = tắt), `tb_tieu_de`, `tb_noi_dung`
  (`{ma}` thay bằng số HĐ). Trống → hằng mặc định "Đơn đã sẵn sàng" / "Đơn {ma} đã xong, mời bạn đến quầy nhận" (cắt 120 / 200 ký tự lúc đọc).
- Giao diện: một khối nhỏ (công tắc, hai ô chữ, "APNs: đã cài / chưa cài · Web Push: đã cài / chưa cài") trong thẻ "📱 App khách hàng".
  - A: khối trong file mới `client/src/pages/CaiDat/ThongBaoKhach.jsx` (~60 dòng), Settings.jsx thêm 2 dòng. **Cần thêm vào Phạm vi (Q2).**
  - B: viết thẳng trong `Settings.jsx` (đã 2126 dòng) ~60 dòng. Trong Phạm vi nhưng trái LUAT §3 (file quá lớn → tách theo việc).
  → **đề xuất A**; chủ quán không thêm Phạm vi thì làm B.
- `client/src/utils/api.js`: +2 hàm (`docThongBaoKhoa`, dùng hàm settings sẵn có). Build `client/dist`.

### P7. Sao lưu (`backup.js`, +3 dòng)
- `tb_thiet_bi` vào BACKUP_TABLES với `boCot: ['dia_chi','p256dh','auth']` (token / endpoint / khoá KHÔNG vào Excel) và vào danh sách
  không khôi phục (máy thiếu token thì vô dụng — App tự đăng ký lại). `tb_da_gui` xuất bình thường (không bí mật), không khôi phục.

### P8. Hợp đồng + thư (`HOP_DONG_API_KH.md`, BAO_APPKH.md)
- Ba cửa lên bảng cửa + phần máy đọc, ghi chú (tải tin, gộp trùng, 10 máy, 404 khi tắt), nhật ký, PHIEN_BAN 26 → 27 (chat đổi số lúc gộp
  nếu PR #125 / XOA-TK-1 đã tăng). `viec/THONG-BAO-1/BAO_APPKH.md` báo App. `thu_HOPDONG_KH.js` xanh.

### P9. Thư viện
- `web-push` (package.json + lock). Chỉ dùng `generateRequestDetails` + `setVapidDetails` không cần — truyền VAPID theo từng lời gọi.

**Ước lượng:** code ~400 dòng (nang_cap 25 · khoá 45 · thongBao 170 · thietBi 90 · quay/index/loi/backup 12 · giao diện 60) ≤ ngân sách 450.
Bài thử ~450 dòng.

## 3. Ca thử ↔ Nghiệm thu (`cong_cu/thu_THONGBAO1.js`, khuôn `thu_KHMUA1.js`: libsql kho tạm, APNs giả = máy chủ http2 cleartext trên
127.0.0.1 qua `APNS_MAY_CHU`, Web Push giả = máy chủ http 127.0.0.1 với endpoint ghi THẲNG vào `tb_thiet_bi` (cửa chặn http — ca riêng), khoá
ES256 / VAPID sinh trong bài bằng `crypto.generateKeyPairSync`)

| Nghiệm thu | Ca |
|---|---|
| A1 | T1 đăng ký APNs → 200 id; T2 đăng ký lại cùng token (đổi tên máy) → cùng id, 1 dòng; T3 khách B đăng ký token của A → dòng chuyển sang B, A còn 0; T4 đăng ký máy thứ 11 → còn 10, máy `luc_dung` cũ nhất bị gỡ, máy MỚI còn (K3 "phần tử mới không bị loại"); T5 A DELETE máy của B → 404, máy B còn; T6 A DELETE máy mình → 200; DELETE lại → 404; T7 `loai` lạ / token 63 + 201 ký tự / không hex → 400, 64 và 200 ký tự → 200 (ngưỡng trên + dưới); T8 endpoint `http://`, `https://127.0.0.1`, `https://10.0.0.1`, `https://localhost`, `https://fcm.googleapis.com.evil.vn`, `https://evil.vn/fcm.googleapis.com` → 400; `https://fcm.googleapis.com/fcm/send/x` → 200; T9 p256dh 64 byte / auth 15 byte → 400; T10 không token → 401; thân có `khach_id` / `sdt` khác → bị bỏ qua |
| A2 | T12 bước 043 chạy hai lần không lỗi; bảng có UNIQUE; T13 cả BA đường xuất — `export-all`, `GET /export/tb_thiet_bi`, cửa sao lưu tự động `GET /tu-dong` (cùng `docBang` / `dungTepSaoLuu`) — không có cột `dia_chi/p256dh/auth`, không có chuỗi token; T30 khôi phục file có trang `tb_thiet_bi` → 400 (chanTrangTien), bảng không đổi; T29 máy `cho_phep = 0` → không nhận tin; `thu_SAOLUU2` D2c xanh |
| A3 | T28 xếp TOI_DA_HANG_DOI + 1 tin khi máy chủ giả treo → tin vượt bị bỏ + log một dòng, không ném, "Xong" vẫn < 1 s; gửi ≤ GUI_TOI_DA_MOI_GIAY tin / giây (đếm theo giờ máy chủ giả nhận); T14 "Xong" đơn App nhận tại quán → đúng 1 tin APNs + 1 tin Web tới 2 máy của đúng khách, không tới máy khách khác; T15 bấm "Xong" lần hai (409) → vẫn 1 tin; gọi `donXong` hai lần song song → 1 tin; T16 đơn có thẻ giao → 0 tin; T17 đơn quầy (không pos_don_app) → không gọi được "Xong", 0 tin; T18 máy chủ giả trả 410 (APNs) / 404 (Web) → máy bị gỡ, máy khác còn; trả 500 → máy còn; T19 máy chủ giả TREO → "Xong" trả < 1 s, `tb_da_gui.loi` ghi hết giờ sau ≤ HET_GIO_GUI_MS; T20 nhật ký gửi + console không chứa token / endpoint / khoá / tên món |
| A4 | T21 thân APNs đúng `aps.alert.title/body`, `sound`, `loai`, `ma_don`; T22 Web: máy chủ giả GIẢI MÃ được thân aes128gcm bằng khoá riêng của "trình duyệt giả" → JSON đúng `{tieu_de,noi_dung,loai,ma_don}`; T23 đổi `tb_tieu_de` / `tb_noi_dung` → tin mới dùng câu mới; trống → câu mặc định |
| A5 | T24 JWT APNs: header `alg ES256` + `kid`, payload `iss` = TEAM_ID, kiểm chữ ký bằng khoá công khai; Web: header `Authorization: vapid t=…, k=…`; T25 thiếu khoá APNs → tin Web vẫn đi, không lỗi, warn đúng 1 lần; thiếu VAPID → `khoa-web` `{khoa:null}`; T26 `GET /api/pos/kh/thong-bao` → `{apns,web}` đúng theo khoá có / thiếu, không chứa giá trị khoá; T31 quét nguồn `server/`: `APNS_` / `VAPID_` chỉ có ở `khoaThongBao.js` (phép tĩnh trong bài, có đột biến `VS-DOC-KHOA-NGOAI` đọc env trong thongBao.js → đỏ); giao diện "đã cài / chưa cài" + ô câu chữ: chủ quán thử tay (3 thao tác ghi ở báo cáo) |
| A6 | T27 `tb_bat` chưa có / '0' → ba cửa 404 `KHONG_TIM_THAY`, "Xong" → 0 tin |
| A7 | `thu_HOPDONG_KH.js` xanh (đỏ trước khi thêm cửa vào hợp đồng — có sẵn phép "mọi cửa phải có trong hợp đồng") |
| A8 | Đột biến (`dot_bien.py`, có đối chứng): `BV-CHONG-TRUNG` (bỏ INSERT OR IGNORE / bỏ kiểm changes) → T15 đỏ · `VS-GUI-TRUOC-TRA` (await donXong trước res.json) → T19 đỏ · `VS-GUI-TRONG-GD` (gọi + chờ gửi ngay sau câu UPDATE trong `doiTienTrinh`, trước khi trả) → T19 đỏ · `BV-LOC-GIAO` → T16 đỏ · `BV-KHACH-DELETE` (bỏ `AND khach_id`) → T5 đỏ · `BV-CHAN-NOI-BO` (bỏ danh sách trắng) → T8 đỏ · `VS-LOG-TOKEN` (log dia_chi) → T20 đỏ · `VS-HAU-TO-HOST` (so `endsWith` không dấu chấm) → T8 `.evil` đỏ · `BV-TOI-DA-10` → T4 đỏ · `BV-CONG-TAC` → T27 đỏ · `BV-GO-410` → T18 đỏ · `BV-HANG-DOI` (bỏ trần hàng đợi) → T28 đỏ · `BV-CHO-PHEP` → T29 đỏ |
| A9 | `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` — ghi vào trang_thai.md. CHƯA KIỂM: gửi thật tới Apple / Google |

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** "Xong" / "Đang làm" / giao / huỷ của quầy giữ nguyên mã + thời gian trả lời (T19 + bộ thử cũ
`thu_KHMUA1`, `thu_KHMUA2`); khách đổi tài khoản trên cùng máy (T3); trình duyệt Edge (`*.notify.windows.com`) / Firefox / Safari / Chrome (T8 ca 200
cho từng host); cửa App cũ không đổi (`thu_HOPDONG_KH`).

**Đường song song (K4):** mọi nơi đặt `tien_trinh_quay = 'xong'`: `donApp.js:390` (tự xong — không gửi, đúng), `doiTienTrinh` (móc). Mọi nơi đọc
khoá → chỉ `khoaThongBao.js` (grep `APNS_|VAPID_` sau vá = 1 file). Mọi đường xoá máy: DELETE route, tự gỡ 410, vượt 10, chuyển chủ — cùng
bảng, mỗi đường một ca. XOA-TK-1 (xoá tài khoản) và đường xoá khách của quầy `registrations.js:36` (`CAU_XOA_KHACH_TRANG`, ngoài Phạm vi) → Phát hiện để chat nối `DELETE FROM tb_thiet_bi WHERE khach_id = ?` lúc gộp (máy mồ côi không gửi được gì vì đơn mới cần khách — rủi ro thấp). Đơn bị xoá / huỷ (`giaoHang.js:228`, `DON_CON`) → "Xong" trả false → không móc, không gửi (T15 đã phủ nhánh false).

## Soát kế hoạch (agent phụ chỉ đọc)
Đã sửa theo soát: thêm T28–T31, đột biến `VS-GUI-TRONG-GD`, `BV-HANG-DOI`, `BV-CHO-PHEP`, `VS-DOC-KHOA-NGOAI`; phủ ba đường xuất sao lưu + khôi phục; bỏ giới hạn lượt đăng ký (không trong A1); ghi đường xoá khách `registrations.js:36`; sửa dẫn dòng `donApp.js:359`.

## 4. Câu hỏi cần trả lời trước khi làm
- **Q1 — Tên trường hợp đồng.** Bản "Đã hẹn" chốt (PR #125) và các thư `claude/…01122026*` không có trong nhánh; máy không đọc được PR.
  Đề xuất tên ở P5 (`loai: 'apns'|'web'`, `token`, `endpoint`, `khoa: { p256dh, auth }`, `ten_may`; trả `{ success, id }`; `khoa-web` → `{ khoa }`).
  Nhờ chat: dán khối "Đã hẹn — THONG-BAO-1" của PR #125 vào `viec/THONG-BAO-1/` (hoặc xác nhận tên trên) — máy làm ĐÚNG tên đó.
- **Q2 — Phạm vi giao diện.** Thêm `client/src/pages/CaiDat/ThongBaoKhach.jsx` (file mới) vào Phạm vi? Đề xuất: CÓ. Không → viết trong Settings.jsx.
- **Q3 — Danh sách trắng dịch vụ đẩy** (P5) thay cho "chặn IP / nội bộ": chặt hơn và đơn giản hơn (không phải tra DNS); rủi ro: trình duyệt dùng
  dịch vụ đẩy lạ ngoài 4 nhóm trên sẽ không đăng ký được (chưa biết trình duyệt phổ biến nào như vậy). Đề xuất: duyệt danh sách trắng.
- **Q4 — Chữ `{ma}` trong câu tin** = số hoá đơn khách thấy trên bill (vd "HĐ 0123"); đơn chưa có số → mã đơn App. Đề xuất: duyệt.
