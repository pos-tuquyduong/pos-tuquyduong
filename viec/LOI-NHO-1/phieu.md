# LOI-NHO-1 — Sửa 5 lỗi giao diện tìm thấy khi thử trên bản sao 21.12 (màn khách ghép, chữ "Flash", định dạng số tiền, "túi", trần tặng điểm)

<!-- Chat POS bàn 52 soạn 21.12.2026 21:20. Nguồn: thử trên bản sao POS (main e4e55458) — `claude/KET_QUA_THU_BAN_SAO_21122026.md` trong Project.
     Chủ quán 21.12 21:15: "Hãy sửa 5 lỗi nhưng đảm bảo làm cẩn thận để không có lỗi gì" + luật mới "rà soát để không ảnh hưởng hệ thống hiện hữu,
     không xung đột, không chồng chéo" (LUAT_XAY_APP.md §9 — SO-QUYET-DINH-10, nếu chưa gộp thì làm theo đúng ý dưới). Việc THƯỜNG (giao diện, không đổi
     cách tính tiền / điểm / ví) → chạy thẳng tới hết, không chờ duyệt kế hoạch. Model: **Opus**. -->

## Mục tiêu
Năm lỗi nhỏ chủ quán và nhân viên sẽ gặp ngay khi khai trương — làm màn khách tưởng hỏng, bill ghi tên lạ, số tiền lúc phẩy lúc chấm. Sửa đúng 5 lỗi, không đổi
bất kỳ cách tính tiền / điểm / ví nào, không đụng thứ khác đang chạy đúng.

## Nghiệm thu
**A. Màn khách — quầy biết ngay khi vừa ghép** (lỗi nặng nhất)
- Hiện nay: `client/src/pages/ManKhach/MaGhep.jsx:10` `CHU_KY_LAM_MOI_MS = 4 * 60 * 1000` — quầy chỉ hỏi máy chủ 4 phút một lần, nên ghép xong ô "Màn khách" vẫn ghi
  "Chưa ghép màn nào" và quầy KHÔNG đẩy giỏ / thu tiền sang màn khách cho tới khi tải lại trang (đã đo trên bản sao: chỉ sau `reload` mới thấy `POST /man-khach/quay/gio`).
- Phải: ghép xong trên máy tính bảng → trong vài giây (đề xuất ≤ 5 s) quầy hiện "Đã ghép: …", huy hiệu số màn, và lần thêm món / thu tiền kế tiếp hiện ngay trên màn khách,
  KHÔNG cần tải lại trang. Cách đơn giản nhất phải xét trước: khi khung mã ghép đang MỞ (hoặc quầy chưa có màn nào ghép) thì hỏi lại mau, đã ghép thì về nhịp cũ — không mở
  thêm kênh / cửa mới nếu không cần. Nhịp hỏi phải tắt khi rời màn (không rò `setInterval`), không làm tăng tải khi quầy đã ghép.
- Luồng hợp lệ phải KHÔNG đổi: quầy chưa từng ghép vẫn bán bình thường; mã hết hạn vẫn tự đổi; "Đổi mã" vẫn chạy; thu hồi màn ở Cài đặt › Màn khách vẫn chạy;
  hai quầy hai màn không lẫn nhau; MANKHACH-2b/2c (hoá đơn + nhập PIN trên màn khách) chạy như cũ.

**B. Giờ vàng không còn hiện chữ "Flash"**
- Hiện nay đơn trong Giờ vàng: giỏ ghi "Giảm Flash" (`client/src/pages/BanHang/BanHangMoi.jsx` ~634), bill ghi "Giảm Flash sale" (`client/src/utils/hoaDon.js` `giam_flash`).
- Phải: mọi chữ KHÁCH hoặc NHÂN VIÊN nhìn thấy (giỏ, bill cả 2 liên, xem trước hoá đơn, màn khách, lịch sử / chi tiết đơn, báo cáo, thông báo lỗi trả ra màn hình như
  `orders.js` ~1127, `nhanDiem.js` ~31 nếu tới tay khách) gọi là **"Giờ vàng"**. Tên biến / cột / mã lỗi / cửa API nội bộ (`flash_discount`, `/flash`, `DON_FLASH_KHONG_DIEM`…)
  GIỮ NGUYÊN (đổi là vỡ dữ liệu cũ và App KH). grep cả `client/src` và `server/` (K4).
- Chữ bill sửa được ở Cài đặt › In bill & tem: đổi chữ MẶC ĐỊNH; quầy thật có thể đã lưu chữ riêng — nếu giá trị đã lưu đúng bằng chữ mặc định cũ thì hiện chữ mới
  (kế hoạch nêu cách, không ghi đè chữ chủ quán tự gõ khác mặc định). Bài cũ khoá danh sách chữ (nếu có) sửa đúng dòng theo LUAT §6.7.

**C. Số tiền một kiểu duy nhất "107.750đ"**
- Hiện nay Báo cáo, Chi tiết đơn (và có thể nơi khác) viết "107,750đ" vì gọi `toLocaleString()` KHÔNG truyền ngôn ngữ (theo máy người dùng). grep mọi
  `toLocaleString(` / `Intl.NumberFormat` trong `client/src` — có trong `Orders.jsx`, `Customers.jsx`, `Reports.jsx`, `Refunds.jsx`, `DiscountCodes.jsx`, `Settings.jsx`…
- Phải: mọi số tiền / số điểm hiện ra theo `vi-VN` (dấu chấm hàng nghìn), dùng MỘT hàm định dạng chung đã có trong `client/src/utils/` (tìm trước — có thì dùng lại,
  không viết hàm thứ hai). Số trong ô NHẬP (input) không đổi cách nhập. Bài thử: ca máy đặt ngôn ngữ `en-US` vẫn ra "107.750đ".

**D. Báo cáo không ghi "túi" cho mọi món**
- Hiện nay `client/src/pages/Reports.jsx:269` viết cứng `{p.total_quantity} túi`.
- Phải: dùng đơn vị của món (`unit` của món — ly, túi, hũ…) nếu dữ liệu báo cáo có / thêm được rẻ; không có đơn vị thì chỉ ghi số + "phần" (kế hoạch chọn, không viết cứng "túi").
  Grep "túi" cứng ở các màn khác cùng khuôn.

**E. Tặng điểm vượt trần báo ngay, trước khi gõ PIN**
- Hiện nay Khách › Tặng: gõ 60 khi trần 50 → phải gõ PIN rồi máy chủ mới báo "Mỗi lần tặng tối đa 50 điểm".
- Phải: màn hình đọc trần đang cài, báo đỏ ngay dưới ô và KHOÁ nút Tặng / Gửi duyệt khi vượt (giống luật chặn ở máy chủ). Máy chủ VẪN chặn như cũ (không bỏ phép máy chủ).
  Chủ quán / quản lý / nhân viên đều thấy đúng trần. Trần đổi ở Cài đặt → mở lại hộp Tặng thấy trần mới.

## Ràng buộc chung (chủ quán 21.12)
- Rà vùng ảnh hưởng TRƯỚC khi sửa: mỗi lỗi liệt kê mọi file / hàm / màn hình dùng chung thứ sắp đổi; ghi vào `trang_thai.md` mục "Ảnh hưởng". Không chồng chéo: dùng lại hàm sẵn có.
- KHÔNG đổi cách tính tiền / điểm / ví / làm tròn / giá; không đổi cấu trúc DB; không đổi `/api/kh`.
- Mỗi lỗi một bài thử ĐỎ trên code gốc, XANH sau vá + đột biến bỏ vá (BV-) / vá sai (VS-). Chạy `npm test -- --day-du`, `bash ban_mau_pos/chay_thu.sh` (nếu đụng bản mẫu),
  `node tu_chay/cong.js chay`. Ghi 1–3 thao tác thử tay cho mỗi lỗi.

## Phạm vi
- viec/LOI-NHO-1/**
- client/src/pages/**
- client/src/components/**
- client/src/utils/**
- client/src/contexts/**
- client/dist/**
- server/routes/**
- server/utils/**
- cong_cu/thu_*.js
- HOP_DONG_API_KH.md

## Ngân sách
~150 dòng code + ~250 dòng thử. **Phương án đơn giản nhất đã xét:** A — hỏi lại mau chỉ khi khung mã đang mở / chưa ghép; B — đổi chữ hiển thị, giữ tên nội bộ; C — một hàm
định dạng chung; D — đọc đơn vị món; E — đọc trần sẵn có từ Cài đặt.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không (không đụng quyền, tiền, dữ liệu khách) — trừ khi sửa E chạm cửa đọc Cài đặt: chỉ đọc khoá trần, không mở thêm khoá khác cho nhân viên.

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không đổi tên trường / cửa / mã lỗi nội bộ có chữ flash. Không sửa `ban_mau_pos/` (bản mẫu không có chữ "Flash" — chat grep 21.12).
  Không đổi hạng thẻ mặc định của máy mới (ghi Phát hiện nếu thấy).

## Chủ quán duyệt Câu hỏi 1 (22.12.2026 08:21, qua chat POS bàn 52) — LUẬT
Chủ quán: **"Đồng ý câu hỏi 1 LOI-NHO-1: thêm HOP_DONG_API_KH.md vào phạm vi, đổi 3 câu sang Giờ vàng, tăng PHIEN_BAN lên 66"**.
`HOP_DONG_API_KH.md` đã thêm vào Phạm vi. Đổi chữ người thấy của 3 câu (orders.js ~871, ~1638 `VOUCHER_PHAN_TRAM_FLASH`, nhanDiem.js ~31 `DON_FLASH_KHONG_DIEM`) sang
"Giờ vàng"; GIỮ NGUYÊN mọi mã lỗi đang có. Hợp đồng: sửa đúng dòng chép câu, ghi nhật ký cuối file, `PHIEN_BAN` 65 → 66 (main đã v65 từ #256) — sửa 3 bài khoá PHIEN_BAN
chính xác (`thu_GIOVANG1.js` C24, `thu_TANGTAY1.js` N5d, `thu_DIEMHESO2.js` A4) theo LUAT §6.7/6.8, ghi SỐ CA. Viết `viec/LOI-NHO-1/thu_app_kh.md`. Thêm ca quét `server/`
không còn chữ "flash sale" người thấy. LUAT_XAY_APP §9 (không ảnh hưởng hệ thống đang chạy) đã vào main #257 — làm theo.
Máy chạy tiếp `/lam-viec LOI-NHO-1 tiep`.
