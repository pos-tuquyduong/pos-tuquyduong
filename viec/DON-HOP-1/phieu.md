# DON-HOP-1 — Điện thoại: hộp nổi không bị thanh dưới che · nút "Mở Huỷ đơn" · dòng Phí giao trong chi tiết đơn

<!-- Phiếu do chat POS bàn 47 soạn 07.12.2026 12:00 (main sau DON-GOP-1). Máy: Claude Code · SONNET. Việc thường (giao diện) → chạy thẳng.
     Chủ quán 07.12 11:39 (ảnh iPhone, POS › Đơn › ORD-20261129-HD0001 — đơn giao Ahamove): "Hiển thị chưa hết màn hình. Xoá thử đơn thì thấy báo phải huỷ đơn mà không rõ huỷ ở đâu".
     Thư chuyển lời: claude/YEU_CAU_APPKH_GUI_POS_07122026b.md (chat App KH đọc Orders.jsx).
     CHAT ĐÃ ĐỌC (main):
     - client/src/index.css:569 `.modal-overlay { position: fixed; inset: 0; … z-index: 1000 }` và :797 `.bottom-nav { position: fixed; bottom: 0; … z-index: 1000 }`
       (trong @media max-width 768px), thanh dưới đứng SAU trong DOM → CÙNG z-index nên thanh dưới (cùng nút tròn Bán hàng nhô lên `--nho-nut-giua`) đè lên đáy hộp;
       `.modal { max-height: 90vh }` → hàng nút cuối hộp (Đóng · Xử lý sự cố · Huỷ đơn · In) nằm dưới thanh, không cuộn tới được.
     - Orders.jsx: khối Thanh toán (~dòng 560–585: Tạm tính · Giảm giá · Tổng cộng) KHÔNG có dòng phí giao → đơn giao 19.000 + phí 16.000 hiện Tổng 35.000 không giải thích.
       Hộp "Xoá hẳn" (~751–755) dặn "mở chi tiết đơn → Huỷ đơn"; lỗi máy chủ DON_GIAO_DA_GOI_XE (server/utils/giaoHang.js ~465) dặn "dùng Huỷ đơn".
     LƯU Ý chồng chéo: QUYEN-RA-1 (PR #175, sắp gộp) sửa Orders.jsx dòng nút "Xử lý sự cố" (thêm hasPermission('manage_orders')) — chat gộp QUYEN-RA-1 TRƯỚC rồi mới mở máy việc này. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 **Mọi hộp nổi trên điện thoại / máy tính bảng nằm TRÊN thanh dưới**: sửa MỘT chỗ chung (index.css) — vd lớp phủ hộp z-index cao hơn thanh dưới, hoặc chừa đáy
  `calc(var(--cao-thanh-duoi) + var(--nho-nut-giua) + env(safe-area-inset-bottom))`; chọn cách đơn giản, đúng cho MỌI hộp dùng `.modal-overlay` (grep hết các lớp phủ
  `position: fixed` khác của màn — hộp riêng nào cũng bị che thì sửa cùng khuôn, liệt kê trong trang_thai.md). `.modal` dùng chiều cao theo khung nhìn động (`dvh`, có dự phòng
  `vh`) để hàng nút cuối luôn thấy / cuộn tới được. Không đè thông báo (TB-XEP-1, .thong-bao-khung 10000) và hộp PIN (.hoi-pin-nen 9500) — giữ thứ tự lớp của chúng.
  Kiểm ở 360 / 390 / 430 px (và 800 px máy tính bảng) bằng ảnh chụp trình duyệt thật (như VIEC-DUYET-1 làm ảnh), gửi kèm trang_thai.md.
- A2 Hộp "Xoá hẳn" và lời lỗi DON_GIAO_DA_GOI_XE ở màn Đơn: có nút **"Mở Huỷ đơn"** mở thẳng hộp Huỷ đơn của đơn đó (cùng hàm mở như nút Huỷ trong chi tiết),
  CHỈ hiện khi người dùng huỷ được đơn đó (cùng vị từ `hienNutHuy` — một vị từ, không chép biểu thức, K4). Không đổi luật huỷ / hoàn tiền / máy chủ.
- A3 Chi tiết đơn (khối Thanh toán): thêm dòng **"Phí giao"** (phí gốc) và các dòng giảm phí giao (Mã Ahamove, voucher ship) khi đơn có — LẤY SỐ từ cùng nguồn với bill in
  (`dungHoaDon` / dữ liệu hoá đơn GET /:id, hoặc utils/hoaDon.js của quầy — đọc code tìm đúng nguồn, KHÔNG tự tính lại). Các dòng cộng ra đúng Tổng cộng. Đơn không giao: không dòng mới.
- A4 Bài thử ĐỎ trên gốc `cong_cu/thu_DONHOP1.js`: lớp phủ hộp trên thanh dưới (đo z-index / vùng đáy trong CSS đã build) · nút "Mở Huỷ đơn" hiện / ẩn theo quyền (K5: người
  huỷ được phải thấy) · dòng phí giao + giảm phí giao cộng đúng Tổng với số TÍNH TAY (đơn 19.000 + 16.000 = 35.000; đơn có mã Ahamove). Đột biến từng vế.
  `npm test`, build dist, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A5 Thử tay (chủ quán, iPhone): Đơn › mở HD0001 → thấy đủ nút cuối hộp gồm "Huỷ đơn"; thấy dòng Phí giao 16.000đ; Xử lý sự cố › Xoá hẳn → báo lỗi có nút "Mở Huỷ đơn".

## KHÔNG làm
- Không đổi máy chủ, không đổi luật xoá / huỷ / hoàn. Không đổi bản mẫu ban_mau_pos (Lịch sử đơn KHÔNG có nút thu — luật 3 giữ nguyên).

## Phạm vi
- viec/DON-HOP-1/**
- client/src/index.css
- client/src/pages/Orders.jsx
- client/src/pages/Don/**
- client/src/utils/hoaDon.js
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~80 dòng code + ~200 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
