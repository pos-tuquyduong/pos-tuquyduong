# AM-THANH-1 — Tiếng báo ở quầy: chủ quán tải tiếng riêng lên, gán cho từng việc, quản lý một chỗ (Quản lý › Âm thanh)

<!-- Phiếu do chat POS soạn 02.12.2026 08:20 (bàn 44, main e0a7d965). Máy: Claude Code · SONNET (làn mới — rảnh sau WALLET-1). Việc THƯỜNG (không tiền) → chạy
     thẳng tới hết, KHÔNG chờ duyệt kế hoạch; có tải tệp lên → soát bảo mật CÓ. Chỉ quầy — KHÔNG đổi /api/kh (đóng băng tuần khai trương).
     LỜI CHỦ QUÁN 02.12: 07:54 "phần âm thanh cho toàn bộ quán … tôi muốn quản lý được có phần tải lên được"; 08:05 chọn tiếng báo ở quầy + tiếng App khách + thông báo
     đơn, "phương án thông minh, đơn giản, không tốn dung lượng"; 08:07 "tập trung tiếng của quầy trước", tiếng App khách / khách tự ghi âm → bản cập nhật sau.
     CHAT ĐÃ ĐỌC (main e0a7d965): client/src/components/DonAppNoi.jsx:11 TIENG_CHUONG 3 tiếng, :22–33 keuChuong tạo bằng Web Audio (không tệp), :66 kêu khi có đơn App;
       client/src/pages/DonApp.jsx:51 kêu thử; client/src/components/CaiDatChuong.jsx — thẻ chuông (3 khoá don_app_chuong_bat / _tieng / _am_luong, PUT /settings) gắn cùng
       thẻ Giờ hoạt động ở Settings.jsx:1665; menu Quản lý: client/src/pages/QuanLy/menu.js:61 "Giờ mở cửa" (tuKhoa có 'chuong don app'); bảng thẻ CaiDat/theCaiDat.js
       QUYEN_THE (MỘT nguồn, GON-MENU-2). Khuôn lưu tệp nhỏ có sẵn: ảnh món — server/utils/anhMon.js (giới hạn byte một chỗ, kiểm loại theo BYTE ĐẦU bằng hàm chung,
       đường dẫn mang phiên bản = băm SHA-256, cache immutable), route CÔNG KHAI server/routes/products.js:443 GET /anh/:id/:phienBan. -->

## Mục tiêu
Chủ quán tải lên vài tiếng ngắn của quán, gán cho từng việc ở quầy; máy quầy kêu đúng tiếng đó. Tốn rất ít chỗ (tiếng ngắn, giới hạn byte), quản lý ở MỘT màn.
Chưa có tiếng tải lên → mọi thứ như hôm nay (3 tiếng máy tự tạo vẫn là lựa chọn có sẵn).

## Nghiệm thu
- A1 Màn **Quản lý › Âm thanh** (thẻ mới `amThanh` trong `theCaiDat.js`, quyền `manage_settings`; menu Quản lý thêm "Âm thanh", tuKhoa: am thanh, chuong, tieng bao):
  - Danh sách "Tiếng của quán": tên · thời lượng · dung lượng · nút ▶ nghe thử · Xoá. Nút "+ Tải tiếng lên" (chọn tệp trên máy / điện thoại).
  - Bảng "Việc nào kêu tiếng nào": mỗi việc một dòng — chọn tiếng (3 tiếng có sẵn Ding / Chuông hai tiếng / Bíp ba lần + các tiếng đã tải) · âm lượng · bật / tắt · ▶ thử.
  - Chuyển phần chuông đơn App (CaiDatChuong) VÀO màn này (mỗi thứ một chỗ) — bỏ khỏi thẻ Giờ hoạt động; khoá cũ `don_app_chuong_*` giữ nguyên giá trị (máy đọc /
    ghi đúng khoá cũ cho việc "Đơn App mới" — không mất cài đặt đang có). tuKhoa "chuong don app" chuyển từ "Giờ mở cửa" sang "Âm thanh".
- A2 Các việc ở quầy (máy ĐỌC CODE xác định chỗ phát; chỉ móc vào tín hiệu ĐÃ CÓ trên màn — chỗ nào chưa có tín hiệu thì ghi Phát hiện, KHÔNG thêm đường máy chủ mới):
  (1) Đơn App mới (đang có) · (2) tiền chuyển khoản của bill đang thu đã về (màn Bán hàng đang chờ QR) · (3) máy in báo lỗi / lệnh in kẹt · (4) đơn giao Ahamove đổi
  trạng thái quan trọng (tài xế nhận / huỷ) nếu màn đã có tín hiệu. Mỗi việc kêu MỘT lần / sự kiện (không kêu lặp mỗi vòng hỏi).
- A3 Tải lên (máy chủ, khuôn ảnh món): kiểm loại theo BYTE ĐẦU (mp3 / m4a·aac / wav / ogg·opus — hàm chung MỘT chỗ), giới hạn **100 KB / tệp** và **tối đa 12 tiếng**
  (hằng số có tên, một chỗ); quá → 413 / 400 có `code` và lời tiếng Việt ("Tiếng dài quá — cắt còn dưới 5 giây rồi tải lại"). Ở máy (trước khi gửi): đọc thời lượng,
  > 6 giây → báo, không gửi. Tên tiếng ≤ 40 ký tự. Bảng mới (bước nâng cấp chỉ THÊM, số trống kế tiếp — chat đổi lúc gộp): id, ten, loai, du_lieu, phien_ban (băm),
  kich_thuoc, thoi_luong_ms, tao_luc (getNow). Ghi / xoá chỉ `manage_settings`; xoá tiếng đang được gán → các việc đó về "Ding", báo rõ.
- A4 Phát: `GET /api/pos/am-thanh/:id/:phienBan` CÔNG KHAI như ảnh món (chỉ byte tiếng, cache immutable). Quầy tải mỗi tiếng MỘT lần rồi giữ (cache trình duyệt);
  phát bằng hàm `keuChuong` mở rộng (MỘT hàm cho cả tiếng có sẵn và tiếng tải lên) — lỗi tải / phát → kêu "Ding" (không im lặng). Tiếng phát được trên Chrome + Safari
  (iPad / iPhone ở quầy): máy ghi rõ định dạng nào đã thử được.
- A5 Sao lưu: tiếng KHÔNG vào file Excel (byte lớn hơn một ô) — ghi rõ ở màn Sao lưu một dòng "Tiếng của quán không nằm trong sao lưu — mất thì tải lại"; khôi phục không
  đụng bảng tiếng. (Nếu khuôn sao lưu đang có cách gửi tệp nhị phân thì dùng — máy đọc code rồi chọn, ghi lý do.)
- A6 `cong_cu/thu_AMTHANH1.js` ĐỎ trên gốc: tải đúng 100 KB qua / 100 KB + 1 → 413; byte đầu giả (đổi đuôi .mp3 cho tệp ảnh / chữ) → 400; quá 12 tiếng → 400; nhân viên
  không quyền → 403; GET công khai trả đúng byte + header; phiên bản cũ → 404; xoá tiếng đang gán → việc về "Ding"; khoá `don_app_chuong_*` cũ vẫn đọc đúng; mỗi việc kêu
  một lần. Đột biến có đối chứng (bỏ kiểm byte đầu, nới giới hạn, bỏ quyền, kêu lặp, mất khoá cũ).
- A7 `/ra-soat`, `/soat-bao-mat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT. Thử tay (báo cáo): Quản lý › Âm thanh › tải một tiếng ngắn › gán cho
  "Đơn App mới" › ▶ thử → kêu đúng tiếng.

## Phạm vi
- viec/AM-THANH-1/**
- server/utils/amThanh.js
- server/routes/am-thanh.js
- server/index.js
- server/nang_cap/*_am_thanh.js
- server/routes/settings.js
- server/routes/backup.js
- client/src/pages/CaiDat/AmThanh.jsx
- client/src/pages/CaiDat/theCaiDat.js
- client/src/pages/QuanLy/menu.js
- client/src/pages/Settings.jsx
- client/src/components/CaiDatChuong.jsx
- client/src/components/DonAppNoi.jsx
- client/src/pages/DonApp.jsx
- client/src/pages/BanHang/**
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_AMTHANH1.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~350 dòng code + ~300 dòng thử. **Phương án đơn giản nhất đã xét:** chép khuôn ảnh món (bảng nhỏ + đường dẫn mang phiên bản + route công khai); một hàm phát; khoá
cũ giữ nguyên; không thư viện, không chuyển đổi định dạng ở máy chủ.

## Đổi cấu trúc DB
có — một bảng tiếng (chỉ THÊM).

## Thư viện mới
không

## Soát bảo mật
có (tải tệp lên — kiểm byte đầu, giới hạn, quyền; route công khai chỉ trả byte tiếng)

## Cấm
- KHÔNG đổi /api/kh, App KH, tiếng trên App khách, ghi âm của khách (bản sau — chủ quán 02.12 08:07).
- KHÔNG đổi luồng tiền / in / đơn ở màn Bán hàng — chỉ THÊM lời gọi phát tiếng ở chỗ tín hiệu đã có; KHÔNG sửa ban_mau_pos/**.
- KHÔNG gộp, KHÔNG đụng main.
