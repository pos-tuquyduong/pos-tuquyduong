# BAN-THU-1 — Công tắc tạm "Bán không kiểm kho" (chủ quán bật để mọi món sáng, bán thử trước khi nhập đủ công thức / hàng)

<!-- Phiếu do chat POS bàn 47 soạn 06.12.2026 18:10 (main ed47b49). Máy: Claude Code · OPUS. Chủ quán CHỌN "cách 1" lúc 18:03 (đã duyệt hành vi) → chạy thẳng,
     NHƯNG đụng đường bán + kho: đủ đột biến VS/BV, ca K5, /ra-soat, /soat-bao-mat.
     Lý do: món chưa có công thức / chưa đủ hàng đang MỜ ở quầy + App (ảnh chủ quán 17:31: Kho › Pha chế "Chưa làm được (9)": Chưa đặt mức cần giữ, Chưa có công thức).
     CHAT ĐÃ ĐỌC (main ed47b49): server/kho/banHang.js — MỘT chỗ luật "đủ hàng mới bán": chuaSan (:47), docKhaNang (:27), tonMenu (:133 — số menu, chua_cong_thuc),
     kiemDuHang (chặn bán), truKhoDon (trừ kho trong giao dịch đơn — gọi ở routes/orders.js:1213), huyPhieuBan, monChuaSan (A7).
     Người gọi: routes/products.js:14 tonMenu (menu quầy + /api/kh/menu), utils/giuCho.js:119 kiemDuHang (giữ hàng phiên chờ trả), kho/viec.js:203–207 (Việc hôm nay, chỉ đọc). -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu. Gặp chỗ không rõ đụng TIỀN → ghi Câu hỏi, dừng.

## Nghiệm thu
- A1 **Khoá cài đặt** `ban_khong_kiem_kho` ('0' | '1', mặc định '0' / không có = TẮT). CHỈ chủ quán đổi (settings.js — cùng khuôn cổng CHI_CHU_QUAN các khoá khác; giá trị khác
  '0'/'1' → 400 CAI_DAT_KHONG_HOP_LE). Đọc ở MỘT hàm (vd `dangBanKhongKiem(csdl)` trong kho/banHang.js) — mọi chỗ dùng gọi hàm đó.
- A2 **Khi BẬT** (chỉ đổi phần KHO, KHÔNG đổi giá / tiền / điểm / voucher / đơn):
  - `tonMenu`: MỌI món đang bán (is_active = 1) → `{ stock_quantity: null, khong_quan_kho: true, chua_cong_thuc: false }` → quầy, màn khách, App (`/api/kh/menu` `con_hang`) hiện SÁNG, bán được.
  - `kiemDuHang`: không chặn (trả không thiếu) — đơn quầy, đơn App, giữ hàng phiên chờ trả (giuCho) đều đi qua.
  - `truKhoDon`: KHÔNG tạo phiếu bán, KHÔNG trừ kho; đơn ghi một dấu (vd cột / ghi chú có sẵn, hoặc trả `{ bo_qua_kho: true }`) để biết đơn bán lúc công tắc bật — chọn cách
    ít đổi cấu trúc nhất; đổi cấu trúc DB thì DỪNG hỏi. Huỷ đơn bán lúc bật: `huyPhieuBan` không có phiếu → không trả kho (đúng), không lỗi.
  - Đơn tạo lúc TẮT rồi huỷ lúc BẬT (và ngược lại) vẫn trả / không trả kho ĐÚNG theo phiếu của đơn đó (theo dữ liệu, không theo công tắc lúc huỷ).
  - `monChuaSan` / Kho › Việc hôm nay / Pha chế: giữ nguyên (vẫn nhắc món chưa có công thức để chủ quán nhập dần).
- A3 **Khi TẮT**: mọi thứ y như hôm nay (bài thử cũ của KHO-3a, TOPPING-1, KHO-TOPPING-HIEN-1… xanh nguyên).
- A4 **Không quên công tắc:** đang bật → dải VÀNG một dòng "Đang bán không kiểm kho — tắt ở Cài đặt › …" ở màn Bán hàng và Kho (đọc qua API cài đặt có sẵn — utils/api.js, không fetch trần).
  Nút bật / tắt: Cài đặt (chỗ máy chọn, cạnh các cài đặt kho / bán hàng chủ quán đã có), hỏi lại một câu khi BẬT ("Món sẽ bán được dù kho chưa đủ; kho không bị trừ. Bật?").
- A5 Bài thử ĐỎ trên gốc (`cong_cu/thu_BANTHU1.js`, giả lập kho tạm như các bài KHO): bật → món chưa công thức có trên menu sáng (quầy + /api/kh/menu), bán được (POST /orders 200),
  kho KHÔNG đổi (so tồn trước / sau), không phiếu bán; tắt → món đó lại 400 CHUA_CO_CONG_THUC, đơn món có công thức trừ kho đúng như cũ (K5); huỷ đơn bán lúc bật → không trả kho,
  huỷ đơn bán lúc tắt sau khi đã bật → trả kho đúng; nhân viên / quản lý đổi khoá → 403; giá trị '2' → 400; không có khoá → TẮT (ca mặc định).
  Đột biến VS + BV cho mỗi chỗ (tonMenu, kiemDuHang, truKhoDon, cổng chủ quán, giá trị mặc định). `npm test`, build dist, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- A6 Thử tay (chủ quán): Cài đặt bật công tắc → màn Bán hàng có dải vàng, mọi món sáng; mở App tuquyduong.com thấy món sáng; tắt → trở lại như cũ.

## KHÔNG làm
- Không đổi luật tiền, giá, điểm, voucher, ví. Không đổi công thức / dữ liệu món. Không tự bật.

## Phạm vi
- viec/BAN-THU-1/**
- server/kho/banHang.js
- server/routes/settings.js
- server/routes/orders.js
- server/routes/products.js
- server/utils/giuCho.js
- client/src/pages/BanHang/**
- client/src/pages/Kho/index.jsx
- client/src/pages/Settings.jsx
- client/src/pages/CaiDat/**
- client/src/utils/api.js
- client/src/index.css
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~80 dòng code + ~250 dòng thử.

## Đổi cấu trúc DB
không (cần thì DỪNG hỏi)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa kho/viec.js (chỉ đọc), không sửa Layout.jsx (TB-XEP-1 đang sửa).
