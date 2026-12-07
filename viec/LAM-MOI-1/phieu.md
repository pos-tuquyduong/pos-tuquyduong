# LAM-MOI-1 — Màn Bán hàng tự làm mới món còn / hết (không phải bấm tải lại)

<!-- Phiếu do chat POS bàn 47 soạn 07.12.2026 07:00 (main 872e600e). Máy: Claude Code · SONNET. Việc thường (giao diện) → chạy thẳng.
     Chủ quán 07.12 06:47: bật thử "Bán không kiểm kho" rồi tắt, quay lại app vẫn thấy mọi món sáng; tải lại trang mới về "đã bán hết" — "làm thế nào để máy tự động refresh?"
     CHAT ĐÃ ĐỌC (main 872e600e):
     - client/src/pages/BanHang/BanHangMoi.jsx:104–106 `napSanPham` (productsApi.list({ with_stock: 'true' })) chỉ chạy MỘT lần khi mở màn (useEffect :111–121);
       chỉ Flash có vòng 60 giây (:119 setInterval(napFlash, CHU_KY_FLASH_MS), :36 = 60000). → món còn / hết, công tắc, giá đổi ở chỗ khác: quầy không thấy tới khi tải lại.
     - client/src/pages/CaiDat/BanKhongKiemKho.jsx: useCongTac đọc /settings (dải vàng) — cũng chỉ đọc khi mở (kiểm lại dòng `doc`).
     - Máy chủ vẫn tự kiểm đủ hàng lúc tạo đơn (kho/banHang.js kiemDuHang) → đây là việc HIỂN THỊ, không đổi tiền / kho.
     App KH (tuquyduong.com) bị cùng lỗi ở màn Menu — chat POS gửi thư riêng cho App KH, KHÔNG làm ở đây. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 Màn Bán hàng tải lại danh sách món (napSanPham) + dải "Bán không kiểm kho": (a) khi trang được mở lại / quay lại tab (`visibilitychange` → visible, và `focus`),
  (b) theo vòng cùng nhịp Flash (MỘT bộ hẹn giờ chung, hằng số có tên — không thêm số rải), (c) ngay sau khi một đơn hoàn tất. Gọi chồng nhau thì bỏ lượt (đang tải → không gọi thêm).
  Một hàm dùng lại `client/src/utils/lamMoiKhiQuayLai.js` (hook: gọi hàm khi trang hiện lại + theo chu kỳ, dọn khi rời màn) — dải vàng dùng cùng hook.
- A2 KHÔNG làm giật màn: chỉ setSp khi dữ liệu đổi (so nội dung rẻ — vd chuỗi id:con_hang:gia của các món); lỗi mạng lúc làm mới ngầm KHÔNG hiện thông báo lỗi (giữ danh sách cũ,
  lần sau thử lại) — chỉ lần tải đầu mới báo lỗi như hôm nay. Không làm mất giỏ, khách, món đang chọn, ô tìm.
- A3 Món trong giỏ vừa chuyển sang hết hàng: KHÔNG tự xoá khỏi giỏ (máy chủ đã chặn lúc thu, báo đúng món) — chỉ thẻ món ở lưới đổi trạng thái.
- A4 Bài thử ĐỎ trên gốc `cong_cu/thu_LAMMOI1.js` (dựng hook với document giả / jsdom như các bài giao diện có sẵn): visible → gọi; ẩn → không gọi; chu kỳ gọi đúng hằng số; đang tải
  → không gọi chồng; rời màn → dọn hẹn giờ + bỏ nghe sự kiện; dữ liệu giống → không setSp; lỗi ngầm → không báo. Đột biến từng vế. `npm test`, build dist, `--day-du`, `/ra-soat`,
  `cong.js chay` ĐẠT.
- A5 Thử tay (chủ quán): mở Bán hàng trên điện thoại; trên máy khác bật "Bán không kiểm kho" → trong ≤ 1 phút (hoặc ngay khi chuyển app rồi quay lại) món sáng lên; tắt → món hết hàng mờ lại.

## KHÔNG làm
- Không đổi máy chủ, không đổi luật đủ hàng / giá. Không làm App KH. Không thêm kết nối đẩy (socket) — vòng hỏi + khi quay lại là đủ.
- Không đụng phần ảnh của thẻ Nạp tiền / Gift card / Thẻ thành viên (việc ANH-THE-1 đang sửa cùng file — giữ thay đổi ở khối useEffect tải dữ liệu, không sửa phần vẽ thẻ).

## Phạm vi
- viec/LAM-MOI-1/**
- client/src/utils/lamMoiKhiQuayLai.js
- client/src/pages/BanHang/BanHangMoi.jsx
- client/src/pages/CaiDat/BanKhongKiemKho.jsx
- client/dist/**
- cong_cu/thu_LAMMOI1.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~60 dòng code + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
