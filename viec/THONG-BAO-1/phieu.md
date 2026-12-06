# THONG-BAO-1 — Thông báo "Đơn đã sẵn sàng" về điện thoại khách (App iPhone: APNs · App web: Web Push)

<!-- Phiếu do chat POS soạn 01.12.2026 17:45 (bàn 44, main 00ce1438). Máy: Claude Code · OPUS (làn MỚI, chạy song song XOA-TK-1). Đụng dữ liệu khách + khoá bí mật +
     ngoại lệ LUAT §2 → "Chờ duyệt kế hoạch". NHÁNH RIÊNG — KHÔNG gộp trước tối CN 06.12 (đóng băng /api/kh tuần khai trương). Không cần cho bản nộp Apple 07.12 (cầu nối
     v2, bản cập nhật sau) — làm sẵn để gộp cùng đợt.
     NGUỒN: thư App iPhone `claude/YEU_CAU_IOS_GUI_POS_01122026.md` · thư POS `claude/TRA_LOI_POS_01122026c.md` mục 2, 5, 6 · hợp đồng "Đã hẹn" bản chốt (HOP_DONG_API_KH.md,
     PR #125) · cầu nối hàm 9–10 `claude/CAU_NOI_IOS_HAM_KHUNG_01122026.md` mục 2.
     CHAT ĐÃ ĐỌC (main 00ce1438): "đơn sẵn sàng" = DUY NHẤT `donApp.doiTienTrinh(id, 'xong', nguoi)` (server/utils/donApp.js — câu ghi có điều kiện, trả true khi đổi
       thật) gọi từ server/routes/kh/quay.js:36 (quầy bấm "Xong"). Đơn quầy KHÔNG có bước "xong" → không gửi. Đơn có thẻ giao: bước 'dang_lam' đi qua giaoHang.nhanDon;
       bước 'xong' của đơn giao KHÔNG phải "sẵn sàng cho khách" (tài xế lấy) → KHÔNG gửi cho đơn có giao (lọc theo đơn có pos_giao_chuyen).
       LUAT_XAY_APP §2: "đăng ký nhận thông báo" thuộc kho nhỏ của App KH, POS chỉ "nhờ gửi". Trước KH-TACH-1 App chưa có máy chủ → bảng máy nhận thông báo ở nhờ máy chủ
       POS theo KHUÔN /api/nd (server/nd/: bảng riêng tiền tố, đi theo App khi tách) — kế hoạch nêu rõ để chủ quán duyệt ngoại lệ này (một dòng trong ke_hoach.md).
       Thư viện có sẵn: jsonwebtoken (ký JWT ES256 cho APNs); http2 có sẵn trong Node. -->

**Chờ duyệt kế hoạch:** viết `viec/THONG-BAO-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Mục tiêu
Khách đặt đơn trên App rồi đến quán lấy: quầy bấm "Xong" là điện thoại khách hiện tin "Đơn đã sẵn sàng", chạm vào mở đúng đơn — không làm chậm hay hỏng nút "Xong".

## Nghiệm thu
- A1 Cửa đúng hợp đồng "Đã hẹn": `GET /api/kh/thiet-bi/khoa-web`, `POST /api/kh/thiet-bi`, `DELETE /api/kh/thiet-bi/:id` (tên trường, gộp trùng theo token / endpoint, chuyển
  chủ khi đổi tài khoản, tối đa 10 máy / khách — máy thứ 11 gỡ máy cũ nhất, `KHONG_TIM_THAY` khi id không của khách). Khách chỉ thấy / gỡ máy của mình (lấy khách từ token).
  Kiểm chặt đầu vào: `loai` chỉ 2 giá trị; token APNs hex 64–200 ký tự; endpoint Web Push phải `https://` (chặn gửi tới địa chỉ nội bộ / IP — chống SSRF), p256dh / auth
  base64url đúng độ dài.
- A2 Bảng máy nhận thông báo (ở nhờ, bước nâng cấp chỉ THÊM, số trống kế tiếp): khách, loại, token / endpoint + khoá (bí mật — KHÔNG trả ra, KHÔNG vào Excel sao lưu),
  tên máy, cho_phep, lúc tạo / dùng gần nhất. Xoá tài khoản (XOA-TK-1) xoá máy của khách — ghi một dòng Phát hiện để chat nối khi gộp cả hai.
- A3 Gửi: khi `doiTienTrinh(…, 'xong')` trả true cho đơn App KHÔNG có giao → xếp MỘT tin cho đơn đó (khoá chống trùng theo ma_don + loại tin — bấm lại / hai máy cùng bấm
  vẫn một tin) → gửi NỀN, ngoài giao dịch, sau khi trả lời quầy; lỗi / hết giờ gửi không ném ra route. Giới hạn tốc độ (hằng có tên). Token APNs báo hết hạn (410 /
  BadDeviceToken) hoặc Web Push 404 / 410 → tự gỡ máy. Ghi nhật ký gửi: ma_don, loại máy, thành công / lỗi (KHÔNG in token, khoá, nội dung đơn).
- A4 Nội dung: tiêu đề + một dòng do POS soạn — hằng số mặc định có tên ("Đơn đã sẵn sàng" / "Đơn <mã> đã xong, mời bạn đến quầy nhận"), chủ quán sửa ở Quản lý ›
  Cài đặt quán › App khách hàng (cùng chỗ công tắc). APNs: `aps.alert { title, body }`, `sound: "default"`, `loai`, `ma_don`. Web Push: JSON `{ tieu_de, noi_dung, loai,
  ma_don }` mã hoá aes128gcm theo chuẩn (RFC 8291) — dùng thư viện `web-push` (cho phép, mục Thư viện mới).
- A5 Khoá chỉ ở biến môi trường Render, đọc ở MỘT module (vd server/utils/khoaThongBao.js): `APNS_KHOA_P8` (nội dung .p8), `APNS_KEY_ID`, `APNS_TEAM_ID`, `APNS_BUNDLE_ID`,
  `APNS_MOI_TRUONG` (sandbox | production) · `VAPID_KHOA_CONG_KHAI`, `VAPID_KHOA_BI_MAT`, `VAPID_LIEN_HE` (mailto:). Thiếu khoá loại nào → bỏ qua loại đó (log một lần),
  `khoa-web` trả null khi thiếu VAPID. Không in khoá ra log / báo cáo. Quản lý › Cài đặt quán › App khách hàng hiện "APNs: đã cài / chưa cài · Web Push: đã cài / chưa cài".
- A6 Công tắc "Gửi thông báo cho khách" (mặc định TẮT tới khi chủ quán cài khoá + bật). Tắt → cửa 404 `KHONG_TIM_THAY`, không gửi.
- A7 Hợp đồng: chuyển THONG-BAO-1 từ "Đã hẹn" lên bảng cửa + Ghi chú + nhật ký + PHIEN_BAN kế tiếp; `thu_HOPDONG_KH.js` xanh; `BAO_APPKH.md`.
- A8 `cong_cu/thu_THONGBAO1.js` ĐỎ trên gốc, với APNs / Web Push GIẢ (máy chủ http2 / https giả trong bài thử — không gọi Apple / Google thật): đăng ký / cập nhật / gỡ /
  chuyển chủ / quá 10 máy; khách A gỡ máy khách B → 404; bấm "Xong" đơn App nhận tại quán → đúng MỘT tin tới mọi máy của đúng khách; bấm hai lần / hai máy → vẫn một tin;
  đơn có giao → không gửi; đơn quầy → không gửi; máy chủ đẩy giả trả 410 → máy bị gỡ; máy chủ đẩy giả treo → nút "Xong" vẫn trả trong < 1 s; thiếu khoá → không gửi, không
  lỗi; endpoint http:// hoặc IP nội bộ → 400; JWT APNs đúng thuật toán ES256 + kid + iss; công tắc tắt → 404, không gửi. Đột biến (đối chứng): bỏ khoá chống trùng · gửi
  trong giao dịch / chờ gửi xong mới trả quầy · bỏ lọc đơn giao · bỏ kiểm khách của token ở DELETE · bỏ chặn endpoint nội bộ · in token ra log.
- A9 `/soat-bao-mat`, `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT. CHƯA KIỂM được trong hộp cát: gửi thật tới APNs / Web Push (chưa có khoá) —
  ghi rõ; chủ quán thử khi đã cài khoá.

## Phạm vi
- viec/THONG-BAO-1/**
- server/routes/kh/**
- server/utils/donApp.js
- server/utils/thongBao.js
- server/utils/khoaThongBao.js
- server/routes/backup.js
- server/nang_cap/*_thong_bao.js
- client/src/pages/Settings.jsx
- client/src/utils/api.js
- client/dist/**
- package.json
- package-lock.json
- HOP_DONG_API_KH.md
- cong_cu/thu_THONGBAO1.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
- client/src/pages/CaiDat/ThongBaoKhach.jsx
- client/src/pages/CaiDat/AppKhachHang.jsx

## Ngân sách
~450 dòng code + ~450 dòng thử. **Phương án đơn giản nhất đã xét:** móc MỘT chỗ (sau doiTienTrinh 'xong' trả true); hàng đợi trong bộ nhớ (máy chủ khởi động lại thì tin chưa gửi
có thể mất — chấp nhận, tối đa một tin / đơn); APNs bằng http2 + jsonwebtoken có sẵn; chỉ Web Push dùng thư viện.

## Đổi cấu trúc DB
có — bảng máy nhận thông báo + nhật ký gửi (chỉ THÊM, số bước trống kế tiếp — chat đổi lúc gộp).

## Thư viện mới
có — `web-push` (mã hoá Web Push RFC 8291 + VAPID; tự viết > 50 dòng và kém an toàn). Không thêm thư viện nào khác.

## Soát bảo mật
có (khoá bí mật, SSRF endpoint, khách chỉ thấy máy của mình, không lộ nội dung đơn / token trong log)

## Cấm
- KHÔNG đổi hành vi / thời gian trả lời của nút "Xong", Đang làm, giao hàng, thanh toán; KHÔNG sửa client/src/pages/BanHang/**, server/routes/orders.js.
- KHÔNG gọi APNs / Web Push thật trong bài thử; KHÔNG ghi khoá vào code / kho / log.
- KHÔNG gộp, KHÔNG đụng main.

## Chủ quán duyệt kế hoạch — 01.12.2026 19:10 ("đồng ý hết", chat bàn 44 chép)
- NGOẠI LỆ LUAT §2 ĐƯỢC DUYỆT: bảng máy nhận thông báo nằm nhờ CSDL POS (theo khuôn /api/nd), chuyển đi được khi App có máy chủ.
- Câu 1: đã ghép main 159e8aed (có #125) — mục "Đã hẹn — THONG-BAO-1" trong `HOP_DONG_API_KH.md` là TÊN CHỐT, làm ĐÚNG: `loai: "apns" | "webpush"`
  (không phải "web"), `token` (apns), `subscription: { endpoint, keys: { p256dh, auth } }` (webpush), `ten_may?` ≤ 40, `cho_phep: { don_san_sang: bool }`; trả `{ id }`;
  gửi lại cùng token / endpoint = cập nhật cùng id, đổi khách thì chuyển chủ; tối đa 10 máy / khách (máy cũ nhất bị gỡ, không lỗi); `GET /thiet-bi/khoa-web` →
  `{ khoa_cong_khai | null }`; `DELETE /thiet-bi/:id`; nội dung tin APNs `aps.alert { title, body }` + `loai: "don_san_sang"`, `ma_don`; Web Push JSON
  `{ tieu_de, noi_dung, loai, ma_don }`. Công tắc tắt → 404 `KHONG_TIM_THAY`. Xong: chuyển lên bảng cửa, PHIEN_BAN 27 tạm — chat đánh lại số lúc gộp.
- Câu 2: thêm file mới `client/src/pages/CaiDat/ThongBaoKhach.jsx` (Phạm vi dưới), Settings.jsx / AppKhachHang chỉ gắn nó vào — không viết thêm vào Settings.jsx.
- Câu 3: danh sách trắng 4 dịch vụ đẩy (Google, Mozilla, Apple, Microsoft) — đồng ý.
- Câu 4: `{ma}` = số hoá đơn khách thấy trên bill; chưa có thì mã đơn App — đồng ý.
- Thư viện: chat đã thêm `web-push ^4.0.0` vào package.json + package-lock.json (commit f22530eb). Máy KHÔNG cài thư viện nào khác. Máy chưa có thư mục
  node_modules của web-push → chạy `npm ci` (cài đúng lockfile); người gác chặn thì ghi CHƯA KIỂM + câu hỏi, không lách.
- Nối với XOA-TK-1 và quầy xoá khách (`server/routes/registrations.js`): chat nối lúc gộp — máy không làm.
