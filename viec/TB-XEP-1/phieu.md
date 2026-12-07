# TB-XEP-1 — Xếp thông báo: mỗi loại một chỗ cố định, không chồng lên nhau + 🔔 xem lại

<!-- Phiếu do chat POS bàn 47 soạn 06.12.2026 12:00 (main 03362bc). Máy: Claude Code · SONNET. Việc thường (giao diện) → chạy thẳng.
     Chủ quán DUYỆT mẫu tab ⑦ "Ý 4" (https://claude.ai/artifact/1XBnDNVqQf5N2Ga5qRCHpq) lúc 06.12 11:27 ("đồng ý"). Chép HÀNH VI của mẫu, không chép mã.
     CHAT ĐÃ ĐỌC (main 03362bc): client/src/components/Layout.jsx gắn ThongBao (:167), ThanhTramIn (:200), ThanhLoiAhamove (:201, chỉ Bán hàng + Giao hàng),
     useDonApp + DaiDonApp (:31, dải đơn App đầu trang + số đỏ menu, chuông kêu ở máy "Máy ở quán" — DonAppNoi.jsx:1-30, NHIP_MS 15 s, AM-THANH-1);
     ThongBao.jsx + thongBaoKho.js (BAO-1a: góc trên phải, TOI_DA 3, xanh tự ẩn 4 s, đỏ có ×; baoXong / baoLoi / baoLoiTu dùng ở mọi màn).
     Hoàn tác 5 giây hiện có ở Orders.jsx, Settings.jsx, HopHuyDon.jsx. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 **Một bộ xếp thông báo** (mở rộng `thongBaoKho.js` + `ThongBao.jsx`, gắn MỘT lần ở Layout như BAO-1a). Bốn chỗ:
  1. **Dải trên cùng** — lỗi máy in (ThanhTramIn), lỗi Ahamove (ThanhLoiAhamove), mất mạng / máy chủ không trả lời. Đứng tới khi hết lỗi hoặc bấm "Đã xem".
     Tối đa MỘT dải hiện; có nhiều thì dải nặng nhất + "(+n lỗi khác)" bấm mở xem hết. Nội dung + nút của từng thanh GIỮ NGUYÊN (chỉ đổi chỗ / cách xếp).
  2. **Góc phải trên** — thẻ: 🔔 đơn App mới · 🛵 ship (tài xế đã nhận / đã giao / chuyến huỷ / giao lỗi) · ✅ việc mới · 🟠 cần duyệt. Tối đa 3 thẻ, mới nhất trên,
     dư thì một dòng "+n thông báo khác — xem ở 🔔". Tự ẩn sau 8 giây; RIÊNG **đơn App mới** và **cần duyệt** đứng tới khi bấm (bấm = mở đúng chỗ, × = ẩn).
     Rộng tối đa 300 px (điện thoại: hết chiều ngang dưới thanh đầu) — KHÔNG che giỏ hàng và nút In ở Bán hàng.
  3. **Giữa dưới** — báo thao tác vừa làm (`baoXong`: "Đã lưu…", "Đã thu…") và lỗi của thao tác (`baoLoi`, đỏ, đứng tới khi ×). Chỉ MỘT cái; cái mới thay cái cũ.
     Nằm TRÊN nút In / thanh nút dưới (không che). Các thanh Hoàn tác 5 giây hiện có (Orders.jsx, Settings.jsx, HopHuyDon.jsx) GIỮ NGUYÊN chỗ và hành vi —
     thông báo giữa dưới không được đè lên chúng (đo bằng màn thật ở 3 cỡ).
  4. **🔔 trên thanh đầu** (mọi màn, mọi cỡ) — số = thông báo hôm nay chưa xem trên máy này; bấm mở danh sách hôm nay (cả cái đã tự ẩn), bấm một dòng → mở đúng chỗ.
     Lưu theo máy (bộ nhớ trình duyệt, bọc try/catch), không gửi máy chủ.
- A2 **Đơn App mới:** dải đơn App đầu trang (DaiDonApp) thôi là dải — thành THẺ góc phải "🔔 Đơn App mới HDxxxx · n món" đứng tới khi bấm (bấm → `/don-app`, link này
  DON-GOP-1 sẽ chuyển về `/orders?loc=app`). Chuông, luật "mới", "Máy ở quán", số đỏ menu: GIỮ NGUYÊN (DonAppNoi.jsx).
- A3 **Ship:** thẻ khi một chuyến giao đổi sang có tài xế / xong / huỷ / giao lỗi — lấy từ dữ liệu POS đang hỏi sẵn (không thêm route mới nếu đã có chỗ đọc chuyến; cần thì
  một cửa CHỈ ĐỌC, đã đăng nhập). Mỗi lần đổi một thẻ, không thẻ lặp khi tải lại trang (nhớ trạng thái đã báo theo máy, như tập "đã thấy" của đơn App).
- A4 **Sẵn chỗ cho "việc mới" và "cần duyệt":** một hàm gọi chung (vd `baoGoc({ loai: 'viec' | 'duyet' | 'app' | 'ship', tieuDe, toi, giu })`) để VIEC-DUYET-1 gọi sau —
  việc này KHÔNG tạo nguồn việc / duyệt nào (chỉ hàm + bài thử).
- A5 Mọi chỗ đang gọi `baoXong` / `baoLoi` / `baoLoiTu` chạy y như cũ (không sửa từng màn). Chữ thông báo không đổi.
- A6 Bài thử ĐỎ trên gốc (`cong_cu/thu_TBXEP1.js`): tối đa 3 thẻ góc + "+n" (ca thẻ MỚI đẩy thẻ cũ nhất ra — K3 bổ sung 11.11); thẻ thường ẩn sau 8 s, thẻ app/duyet
  KHÔNG ẩn (ca ngay trước / ngay sau 8 s); giữa dưới chỉ 1 (cái mới thay cái cũ); lỗi đỏ đứng tới khi ×; dải trên tối đa 1 + "(+n)"; 🔔 đếm + danh sách gồm cái đã ẩn;
  đơn App mới → thẻ (không còn dải); ship đổi trạng thái → 1 thẻ, tải lại không báo lại. Đột biến ≥ 1 VS + 1 BV mỗi chỗ vá (vd ẩn cả thẻ app sau 8 s; bỏ giới hạn 3).
  `npm test`, `--day-du`, `bash ban_mau_pos/chay_thu.sh` (≥ 186 nếu đụng màn bản mẫu), `/ra-soat`, `cong.js chay` ĐẠT.
- A7 Thử tay (chủ quán): đặt 1 đơn App thử → thẻ góc phải đứng yên tới khi bấm; lưu một cài đặt → "Đã lưu" ở giữa dưới; rút mạng máy in → dải đỏ trên cùng; bấm 🔔 xem lại.

## KHÔNG làm
- Không đổi luật chuông / âm thanh (AM-THANH-1), không thông báo đẩy khi POS đóng (THONG-BAO-POS-1 sau khai trương), không đổi nội dung thanh trạm in / Ahamove.
- Không sửa màn Đơn hàng / Đơn App / menu (`Orders.jsx`, `DonApp.jsx`, `QuanLy/menu.js`, `App.jsx`) — việc DON-GOP-1 chạy song song.

## Phạm vi
- viec/TB-XEP-1/**
- client/src/components/ThongBao.jsx
- client/src/components/thongBaoKho.js
- client/src/components/Layout.jsx
- client/src/components/DonAppNoi.jsx
- client/src/components/ThanhTramIn.jsx
- client/src/components/ThanhLoiAhamove.jsx
- client/src/utils/**
- client/src/index.css
- client/dist/**
- server/routes/giao-hang.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~250 dòng code + ~200 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. KHÔNG sửa `Orders.jsx`, `DonApp.jsx`, `QuanLy/menu.js`, `App.jsx` (DON-GOP-1).
