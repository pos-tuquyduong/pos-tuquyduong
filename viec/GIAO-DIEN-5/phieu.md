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
  (KH-MUA-2 đã gộp 30.11 → ĐƯỢC gắn NutLui cho GiaoHang). Màn Bán hàng: theo `ban_mau_pos/DAC_TA.md`, không thiết
  kế lại — chỉ sửa lỗi hiển thị đúng bảng B2.
### C. Kiểm
- C1 thu_GIAODIEN5 ĐỎ trên d4f446a9 (đột biến từng màn bỏ NutLui + đối chứng). thu_GIAODIEN3 / 4 / 4b xanh; `bash ban_mau_pos/chay_thu.sh` 186 / 0.
- C2 `cd client && npm run build`; `npm test`; `--day-du`; `node tu_chay/cong.js chay` ĐẠT.
- C3 Thử tay (báo cáo): (1) điện thoại: Quản lý › Mã giảm giá → thấy ← ở trên, bấm về Quản lý; (2) Bán hàng › Giao hàng → ← về Bán hàng; (3) mở 2 màn
  trong bảng ra_soat.md đã sửa, so ảnh trước / sau.

### D. Bố trí điện thoại mới — chủ quán chốt 30.11.2026 14:37 ("đồng ý thiết kế mới" = 1A 2A 3A)
Bản thử chủ quán duyệt: `viec/GIAO-DIEN-5/ban_thu_bo_tri.html` (= https://claude.ai/artifact/8SLZBjCqGTuP78HA2RZkM9). CHỈ đổi bố trí ĐIỆN THOẠI
(dưới mốc thanh dưới hiện có); máy tính / máy tính bảng ngang GIỮ thanh bên trái như cũ (`MAY_TINH`).
- D1 (1A) Thanh dưới: thứ tự **Hôm nay · Đơn · Bán hàng · Khách · Thêm** — "Bán hàng" ở GIỮA, nút tròn đỏ viền vàng nổi lên (≈ 58 px, nhô ~26 px trên
  thanh), chữ "Bán hàng" dưới nút; các mục khác như cũ. Nhân viên không có quyền Hôm nay: **Đơn · Bán hàng · Khách · Thêm** (Bán hàng vẫn là nút tròn).
  Đổi ở `QuanLy/menu.js` `DIEN_THOAI` (một chỗ) + kiểu nút ở Layout / CSS. Bài cũ `thu_BH2.js` F2 / F3 khoá thứ tự cũ → bài SỬA thường (LUAT §6.8, chủ quán
  đã duyệt đổi): ĐỎ trên gốc, ghi SỐ CA.
- D2 (2A) Màn Bán hàng, hàng trên cùng (`BanHangMoi.jsx` ~dòng 488–492): bỏ 3 nút chữ to lệch phải → MỘT hàng: tên quán "Tứ Quý Đường" (chữ có chân, đỏ) bên
  trái + 3 nút biểu tượng nhỏ (≈ 58 × 46 px, biểu tượng trên, chữ 10 px dưới, `flex: none`, không xuống dòng): **Giao** (số đơn đang giao nếu có sẵn số —
  không có thì không hiện số, KHÔNG gọi thêm máy chủ) · **Màn khách** (giữ nguyên MaGhepManKhach, chỉ đổi kiểu nút) · **Kiểu màn** (mở đúng khung cài đặt
  kiểu màn như nút cũ). Không tràn ở 360 / 390 px. Máy tính: giữ như cũ hoặc cùng kiểu — chọn cái gọn hơn, ghi lý do.
- D3 Ô tìm khách (`ThanhKhach.jsx`): chữ gợi ý "Tìm khách: SĐT hoặc tên"; nút quét thẻ ở điện thoại chỉ còn biểu tượng máy ảnh (`aria-label="Quét thẻ"`,
  ≥ 44 px), máy tính giữ "Quét thẻ". Hành vi giữ nguyên (trống = khách lẻ, không tạo khách — luật 6).
- D4 (3A) Menu "Thêm" (ngăn kéo từ MÉP PHẢI, giữ nền sơn mài đỏ, tên quán + "Đông Y Dưỡng Thể", người dùng + Đăng xuất): CHỈ các mục KHÔNG có ở thanh dưới,
  theo quyền: **Đơn App (số đỏ → nền vàng) · Kho · Giao hàng · Màn khách · Quản lý**. "Màn khách" trong menu: về Bán hàng và mở khung mã ghép như bấm nút
  Màn khách; nếu làm vậy phải sửa luồng phức tạp → bỏ mục này khỏi menu, ghi Phát hiện. Ngăn kéo rộng ≈ 78 % màn. Thanh bên máy tính KHÔNG đổi.
- D5 Thử: thu_GIAODIEN5 thêm ca D1–D4 (thứ tự thanh dưới đủ quyền / nhân viên, nút giữa có lớp nút tròn, hàng trên BanHang có 3 nút + không tràn 360 px,
  menu Thêm điện thoại không chứa Bán hàng / Hôm nay / Đơn / Khách, thanh bên máy tính vẫn đủ 7 mục). Chụp 360 · 390 px trước / sau vào ra_soat.md.

- D6 LỖI (chủ quán 01.12 07:51, iPhone, ảnh `viec/GIAO-DIEN-5/loi_dai_trong_01_12.jpg`): màn Bán hàng điện thoại có **một dải trống cứng** giữa hàng món cuối và
  thanh dưới — lưới món bị cắt sớm, dải nền đứng yên che phần màn. Chat nghi (CHƯA đo): banHang.css `@media (max-width: 768px) .bh { height: calc(100dvh -
  160px …) }` (GIAO-DIEN-4b E1) CỘNG index.css `.main-content { padding-bottom: calc(80px + env(safe-area-inset-bottom)) }` = chừa chỗ thanh dưới HAI lần.
  Máy ĐO bằng Chrome trước khi sửa (390 × 844, giỏ trống và giỏ có món, có / không khung giao): đáy vùng cuộn món phải SÁT mép trên thanh dưới (≤ 4 px,
  tính cả nút tròn nhô lên của D1 — món cuối không bị nút tròn che: chừa đúng phần nhô), cuộn tới được món cuối, không dải trống. Sửa MỘT chỗ chừa chỗ
  (biến CSS chiều cao thanh dưới dùng chung), không chồng hai lớp. Ca thử: giả lập 390 / 360 px đo `vùng món.bottom` vs `thanh dưới.top`; đột biến trả lại
  phép chừa hai lần phải BẮT. Rà cùng khuôn (K4) các màn có cuộn riêng trên điện thoại: Đơn, Khách, Kho, Hôm nay.

### E. Mọi màn theo kiểu giao diện mới — không chỉ sửa chỗ vỡ (chủ quán 01.12 16:49 + 17:20 "đồng ý cả 6")
<!-- Chủ quán thử tay GON-MENU-1: "phần nhóm vẫn là kiểu font và giao diện cũ". Chạy SAU GON-MENU-2 (chat ghép main có GON-MENU-2 vào nhánh trước khi chạy). -->
- E1 Màn mở từ Quản lý (mọi thẻ `/settings?the=…`: Hạng thành viên, Điểm & quà, Gói nạp, Giờ vàng, Chương trình, Quảng cáo, Tài khoản nhân viên, Ai được làm gì, Giờ mở cửa,
  Giao hàng, Màn khách, PIN, Sao lưu, App khách hàng) + Mã giảm giá, Hoàn tiền, Mẫu hoá đơn, Đơn thu, Báo cáo / Hôm nay, Đơn App, Đơn hàng, Kho › Giá bán
  (CaiDat/NhomGiaBan.jsx): theo ĐÚNG kiểu của màn Kho / mẫu GIAO-DIEN-4 (`viec/GIAO-DIEN-4/mau_giao_dien.html`) — chữ (họ chữ, cỡ, đậm nhạt), khung thẻ, tiêu đề mục,
  bảng, nút chính / phụ / biểu tượng, ô nhập, ô tick, màu (biến CSS chung; GIỮ đỏ / vàng / kem).
- E2 Cách làm: lớp CSS DÙNG CHUNG (đưa kiểu đang có của Kho thành lớp chung trong index.css nếu cần) thay cho `style={{…}}` màu / cỡ cứng và emoji trên nút (🗑 → biểu tượng
  lucide đang dùng). KHÔNG đổi chữ, luồng, quyền, logic.
- E3 Thử: thu_GIAODIEN5 thêm ca E — các màn E1 không còn mã màu hex cứng trong `style={{` (trừ danh sách ngoại lệ có lý do), không emoji trong nút, dùng lớp chung; ảnh chụp
  trước / sau 390 · 1.280 px trong ra_soat.md. Màn quá ngân sách → làm màn hay dùng trước (Hôm nay, Đơn hàng, Đơn App, Giá bán, Giờ mở cửa, Giao hàng), còn lại ghi Phát hiện.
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
- client/src/components/Layout.jsx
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
~200 dòng code (NutLui + CSS sửa lỗi) + ~120 dòng mục D + ~300 dòng mục E (phần lớn là thay style cứng bằng lớp chung) + ~200 dòng thử + ảnh chụp. Lỗi tìm ra vượt ngân sách → sửa lỗi ở màn hay dùng trước (Bán hàng, Đơn, Khách,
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
