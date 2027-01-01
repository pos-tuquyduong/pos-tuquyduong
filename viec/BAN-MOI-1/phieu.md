# BAN-MOI-1 — quầy tự lên bản mới; cảnh báo cổng QR chỉ của hộ đang bán; chỉnh nhỏ giao diện

<!-- Chat POS bàn 55 soạn và làm 01.01.2027 (main c93987da). Việc thường (giao diện, hạ tầng) → chạy thẳng. -->
Chủ quán 01.01 12:31 (ảnh máy PC): "Trên pos pc vẫn hiện 'hôm nay' chưa phải báo cáo." · "Bỏ phần chữ hộ SaMi chưa cài đi. Những cảnh báo hộ nào thì khi vào tài khoản hộ đó mới hiện."
Nguyên nhân: trang mở liền nhiều ngày không bao giờ tải lại, máy chạy mãi mã của lần mở.

## Nghiệm thu
- A1 Máy chủ nói mình đang chạy bản quầy nào ở mọi trả lời `/api/pos` (một tiêu đề). Không thêm lượt hỏi nào.
- A2 Trang biết mình cũ thì TỰ tải lại ở lúc an toàn: (a) vừa chuyển sang màn khác, hoặc (b) màn mở ra để yên, chưa ai chạm. Không hiện thông báo gì.
- A3 KHÔNG tải lại khi: đã chạm / gõ gì ở màn này · giỏ còn món · còn thay đổi chưa lưu · hộp đang mở · lời ghi đang gửi · chuyển màn mang theo khách · màn khách đang phục vụ khách · trang trạm in đang vẽ tờ in · không tới được máy chủ · máy kêu chuông đơn App đang vắng người.
- A4 Lúc máy chủ đổi bản (hai bản trả lời xen nhau) không tải lại vòng vòng; máy chặn lưu thì không tự tải lại.
- A5 Dòng "Cổng QR" ở Cài đặt: quán nhiều hộ chỉ nói về hộ đang bán; đổi hộ thì dòng đổi theo. Quán một hộ như cũ.
- A6 (rà 11 cỡ máy × 50 màn 01.01) Mọi nút dùng lớp chung trên máy tính bảng cảm ứng cao ≥ 40 px; hàng "Khung giờ" của Giờ vàng không tràn ngang trên điện thoại; chữ nhỏ nhất ở hàng trên màn Bán hàng 11 px.
- A7 Chữ hiện "Chi Mai" đổi thành "Linh Mai" (app đã đổi tên, thư THONG_BAO_CHIMAI_GUI_POS_30122026_DOITEN). Giữ nguyên đường /api/chimai, mã su_co, tiền tố khoá, tên bảng, tên trang trong tệp sao lưu.

## Phạm vi
- viec/BAN-MOI-1/**
- server/index.js
- server/utils/banQuay.js
- server/routes/settings.js
- client/src/App.jsx
- client/src/utils/**
- client/src/components/**
- client/src/index.css
- client/src/pages/BanHang/banHang.css
- client/src/pages/CaiDat/**
- client/src/pages/Kho/chung.js
- server/chimai/tinh.js
- server/kho/phatSinh.js
- server/utils/nhatKyCaiDat.js
- client/src/pages/ManKhach/ManChay.jsx
- client/dist/**
- cong_cu/**
- kiem_tra_truoc_khi_giao.js
- KHUON_LOI.md
- QUYET_DINH_CHU_QUAN.md

## Ngân sách
~150 dòng mã + bài thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Không đổi cách chọn kho lúc test, không đổi đường tiền, không trả khoá hay số tài khoản nào ra màn.
