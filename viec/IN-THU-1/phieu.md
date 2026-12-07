# IN-THU-1 — Nút "In thử" cho từng loại tờ (không tạo đơn thật)

<!-- Phiếu do chat POS bàn 47 soạn 07.12.2026 08:05 (main 872e600e). Máy: Claude Code · SONNET. Việc thường (in) → chạy thẳng.
     Chủ quán 07.12 07:58: "nên có mẫu in thử cho mỗi loại để test máy thay vì phải tạo đơn thật để in thử".
     CHAT ĐÃ ĐỌC (main 872e600e):
     - grep "in thử|in_thu|inThu" trong client/src, server/routes, server/utils, tram_in → KHÔNG có chức năng in thử nào.
     - Hàng đợi in: bảng pos_lenh_in (server/nang_cap/059_tram_in.js: order_id INTEGER NOT NULL, loai, to_so, so_lien, lan…); server/utils/hangDoiIn.js
       themMot / quayGuiIn / tramNhan; duLieuVe(orderId) (~dòng 111) đọc pos_orders + pos_order_items + cài đặt hoá đơn rồi trả cho trạm vẽ; mayCuaTo(loai, che_do) chọn máy.
     - Trạm (tram_in/*.js) chạy trên máy tính ở quán — đổi code trạm thì chủ quán phải cài lại → việc này KHÔNG đổi tram_in/.
     - Màn Trạm in: client/src/pages/TramIn/index.jsx (/tram-in). Phiếu kho A5 in bằng trình duyệt: client/src/pages/Kho/XemPhieu.jsx (KHO_IN a5/a4) — chủ quán in A5 từ
       máy tính nối máy Canon (không qua trạm). Cài đặt in phiếu kho: client/src/pages/CaiDat/InPhieu.jsx. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 Màn Trạm in có khối **"In thử"**: mỗi loại tờ trạm đang in (bill · tem · phiếu pha chế — lấy từ danh sách loại có sẵn, không viết cứng ba chữ ở hai nơi) một nút
  "In thử …". Bấm → một lệnh in đi CÙNG đường hàng đợi → trạm → máy in như lệnh thật (kiểm được cả máy chủ, trạm, máy in, chế độ 2 máy / 3 máy).
  Tờ in thử dùng **dữ liệu mẫu cố định** (tên quán + cài đặt hoá đơn thật để thấy đúng khuôn; món mẫu: 1–2 món có topping + ghi chú, giá mẫu) và ghi rõ
  **"IN THỬ — KHÔNG PHẢI ĐƠN"** ở đầu tờ (bill / phiếu) hoặc dòng trên cùng (tem).
- A2 **Không tạo đơn, không đụng tiền / kho / điểm / doanh thu / đối soát / số HD**. Lệnh in thử phân biệt được với lệnh thật (vd cột/giá trị đánh dấu thử, hoặc order_id
  quy ước riêng — chọn cách ít đổi cấu trúc nhất; đổi bảng thì là bước nâng cấp mới chỉ THÊM, số kế tiếp còn trống ≥ 072, ghi trang_thai.md). duLieuVe trả dữ liệu mẫu cho
  lệnh thử theo ĐÚNG dạng trạm đang nhận (trạm không đổi một dòng). Lệnh thử không hiện trong Lịch sử đơn, không làm "IN LẠI · LẦN n" của đơn thật nhảy số,
  không vào báo cáo; danh sách lệnh trên màn Trạm in hiện "In thử" thay cho mã đơn. Lỗi máy in → lệnh thử báo lỗi như lệnh thường (luật 5: không tự in lại).
- A3 Quyền: ai được mở màn Trạm in thì được in thử (cùng cổng); giới hạn chống bấm liên tục (vd tối đa 1 lệnh thử đang chờ / loại — bấm thêm → báo "đang chờ in thử").
- A4 **In thử A5 phiếu kho**: ở Cài đặt › In phiếu (CaiDat/InPhieu.jsx) nút "In thử A5" / "In thử A4" mở hộp in của trình duyệt với MỘT phiếu mẫu (dữ liệu mẫu, chữ "IN THỬ"),
  dùng lại phần vẽ + @page của XemPhieu (không chép khuôn). Không gọi POST /in đếm lần.
- A5 Bài thử ĐỎ trên gốc `cong_cu/thu_INTHU1.js`: tạo lệnh thử từng loại → trạm giả nhận được dữ liệu đúng dạng (so khoá với lệnh đơn thật), có "IN THỬ"; số đơn /
  pos_orders / pos_order_items / doanh thu / đối soát KHÔNG đổi; lệnh thử không vào danh sách đơn / lịch sử; giới hạn chờ (ca ngay dưới / ngay trên); quyền (không có quyền
  Trạm in → 403); lệnh thật vẫn chạy như cũ (K5). Đột biến từng vế. `npm test`, build dist, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A6 Thử tay (chủ quán): Trạm in → In thử bill → ra tờ có chữ IN THỬ ở máy bill; In thử tem → máy tem; Cài đặt › In phiếu → In thử A5 trên máy tính nối máy Canon.

## KHÔNG làm
- Không đổi tram_in/ (trạm ở quán). Không đổi bản mẫu ban_mau_pos / khuôn bill thật (chỉ thêm dòng "IN THỬ" cho lệnh thử).
- Không động tới phần "Tạm dừng in đơn App" (việc khác).

## Phạm vi
- viec/IN-THU-1/**
- server/utils/hangDoiIn.js
- server/routes/in.js
- server/routes/hoaDon.js
- server/nang_cap/072_*.js
- server/nang_cap/chay.js
- client/src/pages/TramIn/**
- client/src/pages/CaiDat/InPhieu.jsx
- client/src/pages/Kho/XemPhieu.jsx
- client/src/utils/api.js
- client/src/utils/inPhieu.js
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~150 dòng code + ~250 dòng thử.

## Đổi cấu trúc DB
có thể (chỉ THÊM — ghi lý do nếu cần).

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
