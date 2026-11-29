# GIAO-DIEN-5 — Nút ← chung ở mọi màn con ngoài Kho + rà chụp MỌI trang POS ở 3 cỡ màn, sửa lỗi hiển thị một lượt

<!-- Phiếu do chat POS soạn 29.11.2026 (bàn 42, main d4f446a9). Máy: Claude Code · SONNET. Việc giao diện thường → chạy thẳng (không chờ duyệt).
     LÀM SAU GIAO-DIEN-4b và TOPPING-2 (cùng máy Sonnet); chat ghép main vào nhánh trước khi máy bắt đầu.
     Chủ quán chốt 29.11 14:29 (bản thử Món & công thức, https://claude.ai/artifact/6KFgiDcinVBsxxyu9KaPa1): C4 "Đồng ý nút quay lại mọi màn con",
     C5 "Đồng ý rà chụp mọi trang". Phần Kho (màn con Kho) do KHO-MON-1 làm — việc này KHÔNG đụng client/src/pages/Kho/**.

     CHAT ĐÃ ĐỌC (main d4f446a9): grep "Quay lại\|← " client/src → chỉ Customers.jsx:425 (← Khách hàng), Settings.jsx:942 (Link "← Quản lý" chữ nhỏ khi
       ?the=), Kho/*. Màn mở từ Quản lý (QuanLy/menu.js NHOM_QUAN_LY) là route riêng KHÔNG có lối lui: /discount-codes (DiscountCodes.jsx), /refunds
       (Refunds.jsx), /invoice-settings (InvoiceSettings.jsx), /don-thu (DonThu.jsx). /giao-hang (GiaoHang/index.jsx, mở từ nút "Giao hàng" ở Bán hàng)
       không có lối lui. Menu chính (QuanLy/menu.js MAY_TINH / DIEN_THOAI) KHÔNG cần nút lui. TieuDeMan.jsx (GIAO-DIEN-4) là tiêu đề chung. -->

## Mục tiêu
Màn nào không nằm trong menu chính thì luôn có nút ← ở TRÊN cùng, một kiểu cho cả POS. Mọi trang POS hiển thị gọn ở điện thoại, máy tính bảng, máy tính.

## Nghiệm thu
### A. Nút ← chung
- A1 MỘT thành phần `client/src/components/NutLui.jsx` (hoặc thêm thuộc tính `ve` vào TieuDeMan — kế hoạch chọn MỘT): nút cao ≥ 44 px, "← <tên màn trước>"
  (điện thoại: chỉ mũi tên + aria-label), đứng trái tiêu đề. Đi về: `navigate(-1)` khi trang trước là của POS, không thì về đích cố định (Quản lý / Bán hàng).
- A2 Gắn cho: Mã giảm giá · Hoàn tiền · Mẫu hoá đơn · Đơn thu (← Quản lý); Cài đặt khi mở từ Quản lý (thay Link chữ nhỏ Settings.jsx:942); Giao hàng
  (← Bán hàng). Màn trong menu chính không có nút.
- A3 Thêm vào `cong_cu/thu_GIAODIEN5.js`: mỗi màn trên có NutLui (ca ĐỎ trên gốc); màn menu chính không có.
### B. Rà chụp mọi trang
- B1 Mở Chrome (giả lập máy chủ + dữ liệu thử) từng route của App.jsx (kể cả các thẻ ?the= của Cài đặt, khung chọn món, màn khách) ở **390 · 820 · 1.280 px**,
  chụp, đo `scrollWidth` > bề rộng màn. Ghi `viec/GIAO-DIEN-5/ra_soat.md`: một bảng (màn · cỡ · lỗi · ảnh · sửa / để lại), ảnh lưu trong viec/GIAO-DIEN-5/.
- B2 Lỗi cần sửa trong việc này: tràn ngang; chữ / nút bị bóp hoặc chồng nhau; chip co lại mất chữ (flex: none); ô nhập kéo dài hết màn máy tính (đặt
  max-width hợp lý); nút đứng tận mép xa ô nó thuộc về; ô tick lệch dòng với chữ; vùng chạm < 44 px ở điện thoại; thanh dính bị che (overflow cha).
  Sửa bằng CSS / bố cục chung (biến, lớp dùng lại), KHÔNG đổi luồng, chữ, logic.
- B3 Màn của việc khác đang chạy / sắp chạy (Kho/** → KHO-MON-1; Customers.jsx → MATKHAU-1; GiaoHang/** → KH-MUA-2): CHỈ chụp + ghi bảng, KHÔNG sửa
  (trừ gắn NutLui cho GiaoHang nếu KH-MUA-2 đã gộp lúc chat ghép main; chưa gộp → ghi Phát hiện). Màn Bán hàng: theo `ban_mau_pos/DAC_TA.md`, không thiết
  kế lại — chỉ sửa lỗi hiển thị đúng bảng B2.
### C. Kiểm
- C1 thu_GIAODIEN5 ĐỎ trên d4f446a9 (đột biến từng màn bỏ NutLui + đối chứng). thu_GIAODIEN3 / 4 / 4b xanh; `bash ban_mau_pos/chay_thu.sh` 186 / 0.
- C2 `cd client && npm run build`; `npm test`; `--day-du`; `node tu_chay/cong.js chay` ĐẠT.
- C3 Thử tay (báo cáo): (1) điện thoại: Quản lý › Mã giảm giá → thấy ← ở trên, bấm về Quản lý; (2) Bán hàng › Giao hàng → ← về Bán hàng; (3) mở 2 màn
  trong bảng ra_soat.md đã sửa, so ảnh trước / sau.

## Phạm vi
- viec/GIAO-DIEN-5/**
- client/src/components/NutLui.jsx
- client/src/components/TieuDeMan.jsx
- client/src/components/**
- client/src/pages/DiscountCodes.jsx
- client/src/pages/Refunds.jsx
- client/src/pages/InvoiceSettings.jsx
- client/src/pages/DonThu.jsx
- client/src/pages/Settings.jsx
- client/src/pages/CaiDat/**
- client/src/pages/QuanLy/**
- client/src/pages/Orders.jsx
- client/src/pages/Reports.jsx
- client/src/pages/DonApp.jsx
- client/src/pages/ManKhach/**
- client/src/pages/BanHang/**
- client/src/pages/GiaoHang/index.jsx
- client/src/index.css
- client/src/**/*.css
- client/dist/**
- cong_cu/thu_GIAODIEN5.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~200 dòng code (NutLui + CSS sửa lỗi) + ~150 dòng thử + ảnh chụp. Lỗi tìm ra vượt ngân sách → sửa lỗi ở màn hay dùng trước (Bán hàng, Đơn, Khách,
Hôm nay), phần còn lại ghi Phát hiện cho đợt sau.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG sửa client/src/pages/Kho/**, client/src/pages/Customers.jsx, server/**.
- KHÔNG đổi chữ máy chủ trả, luồng bán hàng, sáu luật thiết kế (CLAUDE.md §9); không sửa ban_mau_pos/**.
