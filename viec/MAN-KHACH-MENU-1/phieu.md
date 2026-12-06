# MAN-KHACH-MENU-1 — Màn khách lúc rảnh: trang "Thực đơn" đẹp, có ảnh món; sửa lỗi chân màn in mã nhóm; bỏ topping, ẩn món hết hàng

<!-- Phiếu do chat POS soạn 03.12.2026 07:45 (bàn 45, main d5717a18). Máy: Claude Code · SONNET. Việc GIAO DIỆN → chạy thẳng tới hết (LUAT §7), không chờ duyệt.
     Chủ quán 02.12 14:55: "phải hiển thị đẹp, có ảnh". Bản thử chat 44: https://claude.ai/artifact/Wprj3iTESiW7ydPGT5aJPS. Ba điểm hỏi — chủ quán 03.12 07:22
     "tiếp tục triển khai các hạng mục còn đang chờ" → làm theo ĐỀ XUẤT chat 44: (1) món hết hàng ẨN HẲN; (2) 8 món / trang (màn ngang 4×2, dọc 2×4), nhiều hơn
     thì tách trang, mỗi trang đủ số giây quán cài; (3) làm TRƯỚC khai trương 05.12.
     CHAT ĐÃ ĐỌC (main d5717a18): server/utils/manKhach.js:110–114 layMenu — `nhom: p.category` (sau NHOM-MON-1 cột này là MÃ nhóm → chân màn in "nm_89b7qs" — LỖI);
     có topping bán riêng; `het` tính tồn. manKhach.js:192–202 noiDung trả { trang, menu, dia_chi_app, flash }. client/src/pages/ManKhach/TrangRanh.jsx:9–20
     MON_MOI_TRANG = 12, dòng chữ; TEN_NHOM viết cứng { juice, tea } (dòng 8). Bảng nhóm: pos_nhom_mon (nang_cap/035_nhom_mon.js). Ảnh: utils/anhMon.js docAnhMon
     (Map product_id → `/api/pos/products/anh/:id/:phienBan`, công khai, hỏng → Map rỗng, menu không chết). -->

## Nghiệm thu
- A1 Máy chủ (layMenu / noiDung): mỗi món trả `ten`, `gia`, `nhom` = TÊN nhóm từ pos_nhom_mon (không còn mã), `anh` = đường ảnh từ docAnhMon hoặc null; BỎ topping
  (kể cả topping bán riêng); BỎ món hết hàng (ẩn hẳn). Thứ tự theo nhóm như quầy. Không lộ trường nào khác (không giá vốn, không tồn).
- A2 Trang "Thực đơn": lưới 8 món / trang — màn ngang 4 cột × 2 hàng, màn dọc 2 × 4; mỗi ô: ảnh (khung đều, `object-fit: cover`, tải lười) · tên · giá; món chưa có
  ảnh → khung nền kem cùng màu quán + chữ cái đầu tên món (không ô trống xấu). Tiêu đề trang = tên nhóm (một trang chỉ một nhóm; nhóm > 8 món tách trang). Chữ đủ to
  đọc từ 1,5 m. Giữ bộ màu quán (đỏ / vàng / kem, biến màu GIAO-DIEN-5 — không mã hex mới).
- A3 Bỏ TEN_NHOM viết cứng; chân màn không còn mã nhóm. Giữ nguyên: ghép máy, Giờ vàng, chữ quán, QR App, số giây / trang, màn đang thu (ManChay) KHÔNG đổi.
- A4 Ảnh lỗi / mạng chậm → hiện khung chữ cái đầu, không vỡ trang. Trang không còn món nào (hết hàng hết) → bỏ qua trang như hôm nay.
- A5 Bài thử `cong_cu/thu_MANKHACHMENU1.js` ĐỎ trên gốc: noiDung trả tên nhóm (không mã), có `anh`, không topping, không món hết; tách trang 8 món theo nhóm; khoá
  nhánh vẽ (ô ảnh / ô chữ cái). Bài màn khách cũ (thu_MANKHACH*) xanh hoặc sửa theo hành vi chủ quán duyệt (§6.8). Đột biến cho từng điểm A1.
- A6 Chụp màn ngang 1.280×720 và dọc 720×1.280 → không tràn, 8 ô; ghi ảnh chụp vào viec/MAN-KHACH-MENU-1/.
- A7 `npm test`, `--day-du`, `/ra-soat`, `node tu_chay/cong.js chay` ĐẠT.
- A8 Thử tay (chủ quán): (1) mở Màn khách lúc không có đơn → trang Thực đơn có ảnh, 8 món / trang, tiêu đề là tên nhóm. (2) Đặt một món "hết hàng" → món đó biến
  khỏi thực đơn ở lượt làm mới sau (≤ 1 phút).

## Phạm vi
- viec/MAN-KHACH-MENU-1/**
- server/utils/manKhach.js
- client/src/pages/ManKhach/**
- client/dist/**
- cong_cu/thu_MANKHACHMENU1.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~90 dòng code + ~200 dòng thử. Dùng lại docAnhMon, menuQuay, bảng nhóm — không đường mới, không bảng mới.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG đổi màn đang thu (ManChay.jsx), ghép máy, cài đặt trang; KHÔNG đổi menu App KH / quầy.
- KHÔNG gộp, KHÔNG đụng main.
