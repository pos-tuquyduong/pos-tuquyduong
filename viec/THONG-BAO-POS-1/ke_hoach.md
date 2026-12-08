# THONG-BAO-POS-1 — kế hoạch (ngắn; việc thường, làm tiếp không dừng)

## Đã đọc (lượt này)
- `server/utils/thongBao.js` 141 dòng: `guiWeb` (61–71), `canGo` (73–74), hàng đợi `xep` / `choLuot` (37–57), `guiDon` gửi + gỡ máy (77–99).
- `server/routes/kh/thietBi.js`: `endpointHopLe` + `DICH_VU_DAY` (17–25), `docMay` kiểm subscription (28–45).
- `server/viec/duong.js` (POST /yeu-cau 52–56, GET /tom-tat 74–78), `server/viec/duLieu.js` `tomTat` (163–176) = id yêu cầu + phiếu kho mà NGƯỜI HỎI duyệt được.
- `server/utils/donApp.js` `dsQuay` (588–610): "mới" = đơn đã trả (`p.trang_thai = 'da_thu'`) chưa bấm Đang làm (`tien_trinh_quay = ''`).
- `server/index.js`: route viec 137, kho 130, /api/kh 143, webhook payOS / SePay / Tingee 147–152; `mocLoiKho` 91 đứng trước mọi route.
- `client/public/sw.js` (chỉ cache), `client/src/components/Layout.jsx` khối `sidebar-chan` (85–94: tên người + Đăng xuất).

## Phương án
**Phát hiện sự kiện** — A: móc vào từng chỗ tạo (xinIn, tạo phiếu kho trong `server/kho/`, chốt phiên trong `giuCho.js` / `thanh-toan.js`) →
3 file NGOÀI Phạm vi, ~25 dòng. B (chọn): MỘT hàm `quet()` đọc sự kiện gần đây (yêu cầu chờ · phiếu kho chờ · đơn App mới, trong
`CUA_SO_PHUT` = 15 phút), giành từng sự kiện bằng `INSERT OR IGNORE nv_tb_da_gui (su_kien)` (hai nhịp đua → một lần gửi), người nhận Cần
duyệt = đúng `viec/duLieu.tomTat` của người đó (MỘT vị từ với huy hiệu Cần duyệt: chủ quán; quản lý khi "ql"; không phải người xin / người tạo
phiếu; DH vượt hạn mức chỉ chủ quán; nhân viên rỗng). Gọi `quet()` bằng MỘT middleware `app.use('/api', …)` ở `server/index.js` đặt TRƯỚC các route: sau MỌI lần
ghi (không phải GET) xong < 400 dưới `/api` (sau soát kế hoạch: danh sách 6 tiền tố sót `/api/pos/thanh-toan` xác nhận tay / chốt phiên App —
móc cả `/api` thì không còn danh sách phải canh); và nhịp `GET /api/pos/viec/tom-tat`
(máy quầy hỏi 20 s — lưới khi một lần quét hỏng; giãn tối thiểu `QUET_NHIP_MS`). ~1 file trong Phạm vi, ít dòng hơn, phủ luôn loại Cần duyệt
sau này (CAN-DUYET-2) mà không móc thêm. Cửa sổ 15 phút = không báo dồn việc cũ lúc mới bật.
**Gửi** — dùng lại `thongBao.js`: tách `guiMay(c, may, than)` (choLuot + guiApns/guiWeb + bắt lỗi + cờ gỡ) cho cả `guiDon` khách lẫn tin NV;
xuất `xep` (cùng hàng đợi, cùng giới hạn tốc độ). Kiểm subscription: tách `docWebPush(s)` từ `docMay` của `thietBi.js` (cùng danh sách dịch vụ
đẩy — một hàm), không đổi cửa / hợp đồng /api/kh.
**Bảng** (bước `076_thong_bao_nv.js`, chỉ THÊM): `nv_tb_may` (user_id, dia_chi UNIQUE, p256dh, auth, ten_may, loai_tin JSON, luc_tao, luc_dung) ·
`nv_tb_da_gui` (su_kien PK, luc, so_may, so_thanh_cong). ⚠ cần `backup.js` (Câu hỏi 1 trong trang_thai.md).
**Cửa** `/api/pos/thong-bao-nv` (authenticate): GET `/khoa-web` (khoá công khai + loại tin người này bật được) · GET `/may` (máy của mình, không
endpoint) · POST `/may` (đăng ký / đổi loại tin — gộp theo endpoint, chuyển chủ khi đổi người đăng nhập; tối đa 10 máy / người) ·
DELETE `/may/:id` (chỉ máy mình, khác → 404 KHONG_TIM_THAY).
**Màn** — A: trang riêng trong Cài đặt (route + mục menu). B (chọn): nút "🔔 Báo về điện thoại này" ở khối tên người (menu tài khoản) mở hộp
`components/BaoDienThoai.jsx` + phép thuần `components/baoDienThoaiTinh.js` (tên KHÁC hẳn — `baoDienThoai.js` trùng tên khác hoa / thường làm hỏng esbuild; iPhone chưa thêm màn hình chính, loại tin theo vai trò). Ít file hơn.
**Cờ "Máy dùng chung ở quầy"**: chưa có trong code (grep `dùng chung|dung_chung` client/src chỉ ra chú thích khác) → bỏ qua đợt này; màn chỉ bật
khi người dùng tự bấm Bật (không tự mời). GIAO-VIEC-1 gộp thì thêm một điều kiện ở `baoDienThoaiTinh.js`.
**SW**: thêm `push` (hiện tin, `tag` = sự kiện) + `notificationclick` (chỉ mở đường dẫn CÙNG gốc bắt đầu `/`, tập trung cửa sổ đang mở). Không đổi
tên cache: trình duyệt tự cài sw mới khi tệp đổi byte (đã có `skipWaiting` + `clients.claim`).
**Tin**: "Cần duyệt" · "Có 1 yêu cầu cần duyệt: <tên loại>" → `/viec?tab=can-duyet`; "Đơn App mới" · "Đơn App mới #<số HĐ>" → `/orders?loc=app`.
Không SĐT, không tên khách, không số tiền. Không đổi tin khách, bảng khách.
Ngân sách: ~300 dòng code, ~400 dòng thử.

## Ca thử ↔ Nghiệm thu (bài `cong_cu/thu_THONGBAOPOS1.js`, khuôn thu_THONGBAO1: CSDL tạm, Web Push giả 127.0.0.1, giải mã aes128gcm)
- P1: N1 bảng + bước 076 chạy lại không hỏng · N2 đăng ký → 200 {id}, không trả endpoint · N3 đăng ký lại cùng endpoint → cùng id; người khác
  đăng nhập cùng máy → máy chuyển chủ · N4 B xoá máy A → 404, máy A còn; A xoá → 200 · N5 GET /may chỉ máy mình · N6 endpoint lạ (http, IP,
  host ngoài danh sách, cổng) / khoá sai → 400 · N7 loại tin lạ / "viec_giao" (sắp có) → 400; nhân viên gửi can_duyet → bị bỏ · N8 không đăng nhập → 401 ·
  N9 tĩnh: `thongBao.js` có `guiMay` dùng chung, thong_bao_nv không gọi `fetch`/`web-push` riêng; `thietBi.js` và thong_bao_nv cùng gọi `docWebPush`.
- P3: N10 yêu cầu Cần duyệt mới (dựng thẳng trong CSDL; route `POST /api/pos/viec/yeu-cau` THẬT sau móc → ca N20, thêm ở soát vòng 1) → máy chủ quán nhận đúng 1 tin; máy người xin (quản lý) KHÔNG; máy nhân viên KHÔNG ·
  N11 `ai_duyet = ql` → quản lý (không phải người xin) nhận; `chu` → quản lý không nhận · N12 phiếu kho chờ duyệt → người duyệt được nhận, người tạo không ·
  N13 đơn App mới → máy bật don_app nhận; máy không bật không nhận; đơn đã bấm Đang làm không báo · N14 hai lần quét song song → 1 tin / máy ·
  N15 nội dung giải mã: không SĐT, không tên khách, không số tiền; url đúng màn · N16 410 / 404 → gỡ máy; 500 → giữ · N17 sự kiện cũ hơn cửa sổ → không báo — ca biên 14:30 / 15:30 cho CẢ BA nguồn yc / pk / app (N17, N17b — soát vòng 1) ·
  N18 tĩnh: middleware quét trong `index.js` đứng TRƯỚC mount viec / kho / /api/kh / ba webhook (K3: bài tự gắn middleware thì không đo được thứ tự).
- P2/P4 (tĩnh, không Chromium): N19 sw.js có `push` + `showNotification` + `notificationclick` + chặn đường khác gốc · N20 (ca `N20b` trong bài) Layout mở BaoDienThoai;
  BaoDienThoai gọi `pushManager.subscribe` + `Notification.requestPermission` + `api` chung · N21 phép thuần baoDienThoaiTinh.js: iPhone chưa
  standalone → hướng dẫn 3 bước; loại can_duyet chỉ chủ quán / quản lý · N22 dist đã build có chuỗi mới, dist/sw.js = public/sw.js.
  (Mã N20 trong bài dùng cho cả móc quét `quetSau` — ca `N20` — lẫn màn — ca `N20b`.)
- P5: các ca trên đỏ trên gốc 65f5790 (bang_chung_do.txt); đột biến VS-/BV- từng vế (dot_bien.py). P6: thử tay chủ quán (CHƯA KIỂM máy).
- Luồng hợp lệ KHÔNG bị chặn (K5): tin khách "Đơn đã sẵn sàng" vẫn gửi (thu_THONGBAO1 xanh nguyên) · cửa /api/kh/thiet-bi giữ nguyên
  (thu_HOPDONG_KH xanh) · quét lỗi không làm hỏng câu trả lời route (chạy sau `finish`, bắt mọi lỗi) · POST /viec/yeu-cau THẬT vẫn 200 + tin tới (ca N20).
- Soát vòng 1: hai lượt quét cách nhau ≥ `QUET_NHIP_MS` (15 s) DÙ AI GỌI — trạm in `POST /api/pos/in/may/nhan` mỗi 5 s luôn 200; gọi giữa khoảng →
  hẹn MỘT lượt bù cuối khoảng (ca N20 đếm lượt). Bước 076 thêm chỉ mục `kho_phieu(trang_thai, tao_luc)` + `pos_phien_thanh_toan(trang_thai, luc_chot)`
  (cái sau có guard sqlite_master — kho thử toàn bảng nang_cap/ chưa có bảng đó; khuôn bước 003 — soát vòng 2)
  cho câu đọc của lượt quét (ca N1 soi EXPLAIN QUERY PLAN).
- Đường song song (K4): mọi nơi tạo Cần duyệt (xinIn, phiếu kho các loại) → quét theo BẢNG, không theo route; mọi nơi đơn App thành "đã trả"
  (ví trong datDon, ba webhook) → cùng; gỡ máy: cùng `canGo` cho khách và NV.

## Sau soát kế hoạch (agent phụ chỉ đọc)
- Ngoài Phạm vi: chỉ `server/routes/backup.js` (đã ghi Câu hỏi). Đường sót: `POST /api/pos/thanh-toan/phien/:id/xac-nhan-tay` và `/chot` làm đơn App
  thành đã trả → sửa bằng móc mọi lần ghi dưới `/api` (ca N18 tĩnh: `app.use('/api', …quetSau)` đứng trước mọi mount `/api/...`).
- Gợi ý "mốc cao nhất trong pos_settings thay bảng nv_tb_da_gui": KHÔNG dùng — vẫn phải sửa backup.js cho bảng máy, và mốc theo id sai khi đơn
  App trả SAU đơn tạo sau nó (id nhỏ trả muộn bị bỏ — cùng lý do DonAppNoi không theo id).
- Thêm ca: N19 giữ phần cache của sw.js; N20 nút Tắt gọi xoá + `unsubscribe`. Ô "Cần duyệt" hiện theo VAI TRÒ (quản lý luôn thấy: phiếu kho có thể
  "ql" dù in gift "chu"); máy chủ lọc người nhận theo `tomTat` mỗi sự kiện — ca N11 khoá. "Máy dùng chung" chưa có cờ → không ca (đã nói ở trên).
- P5 cổng: npm test · build + --day-du · /ra-soat · /soat-bao-mat · cong.js chay — ghi kết quả ở trang_thai.md. P6 thử tay.
