# GIAO-DIEN-5 — kế hoạch

Việc thường (giao diện): không chờ duyệt. Số dòng đọc lượt này (02.12, HEAD 6fa86af). Phạm vi: xem phiếu; KHÔNG đụng `Kho/**`, `Customers.jsx`, `server/**`, `ban_mau_pos/**`.

## Đã đọc (file:dòng)
- `TieuDeMan.jsx:5–11` trả MỘT `<h1 className="page-title">`; `index.css:162–170` `.page-header` flex space-between, `:684–686` điện thoại `flex-wrap: wrap` và `.page-title { width: 100% }`.
- Màn cần nút ←: `DiscountCodes.jsx:266–271`, `Refunds.jsx:42–46`, `Settings.jsx:751–752` (Link chữ nhỏ "← Quản lý" ở :752), `InvoiceSettings.jsx:800–804` (h1 trần có emoji, không `page-header`), `DonThu.jsx:58` (h1 trần), `GiaoHang/index.jsx:146` (`<h2>` trong `.gh-dau`). Màn menu chính (Orders, Customers, Reports, Kho, QuanLy, DonApp, Bán hàng) KHÔNG có.
- `QuanLy/menu.js:14–29` `MAY_TINH` 7 mục, `DIEN_THOAI` 5 mục (Bán hàng · Hôm nay · Đơn · Khách · Thêm). `Layout.jsx:122–146` `bieuTuong`, `bottomNavItems`; `:158–205` `NoiDungMenu` dùng chung cho thanh bên VÀ menu kéo ra (`navItems` = đủ 7 mục); `index.css:764–800` `.bottom-nav` (padding .5rem + `.bottom-nav-item` ≈ 62–64 px, đo thật ở bước đo), `:676–678` `.main-content padding-bottom: 80px + safe-bottom`; `banHang.css:~131` `.bh { height: calc(100dvh - 160px …) }` (GIAO-DIEN-4b E1).
- `BanHangMoi.jsx:488–492` hàng trên cùng: 3 nút chữ; `ThanhKhach.jsx:~75` placeholder "Khách quen? Gõ SĐT / tên — trống = khách lẻ", nút "Quét thẻ" có chữ; `ManKhach/MaGhep.jsx:44–60` nút "Màn khách" + khung `.bh-cai-dat`, trạng thái mở `mo` nằm TRONG component.
- Số liệu đo bằng `viec/GIAO-DIEN-5/dem_e.py`-kiểu (thư mục nháp): 28 màn / thẻ E có tổng **788** `style={{`, **506** mã hex, **82** emoji (Settings 230/136/46 · Orders 157/104/0 · InvoiceSettings 20/62/7 · Reports 61/42/0 · DiscountCodes 31/12/0 · DonApp 20/19/0 · DoiSoat 24/14/0 …) — vượt ngân sách ~300 dòng nhiều lần → làm màn hay dùng trước (luật phiếu E3), phần còn lại ghi Phát hiện.

## Phương án
| Phần | A (chọn) | B | Lý do |
|---|---|---|---|
| A1 nút ← | MỘT file `components/NutLui.jsx` (nút + hook ghi "đường trước" ở Layout); màn tự đặt `<NutLui den="/quan-ly" ten="Quản lý" />` ở đầu `page-header`; ~45 dòng | thuộc tính `ve` của TieuDeMan | A: header đã có 2 con (tiêu đề · nút phải) — thêm TieuDeMan phải bọc thêm; NutLui độc lập cũng dùng được ở màn không có TieuDeMan (Giao hàng, Đơn thu) |
| A1 hành vi "về đâu" | Layout ghi `duongTruoc` (tên đường trước) mỗi lần đổi đường; bấm ←: nếu đường trước ĐÚNG là đích (`den`) → `navigate(-1)` (giữ cuộn / bộ lọc của màn trước), ngược lại `navigate(den)` | chỉ `navigate(-1)` như phiếu | B nhảy sai chỗ khi trước đó là thẻ khác của Cài đặt / dấu trang / tải lại trang (nhãn "← Quản lý" mà đi chỗ khác = nói sai). A giữ đúng ý phiếu ("-1 khi trang trước là của POS", nhãn luôn thật) |
| A2 gắn | 6 màn trên; Settings đổi Link chữ nhỏ → NutLui; Giao hàng → `den="/"` | | đúng danh sách phiếu |
| D1 thanh dưới | `menu.js DIEN_THOAI` đổi thứ tự (một chỗ); Layout gắn lớp `bottom-nav-giua` + `.tron` cho mục `to === '/'`; CSS nút tròn 58 px, nhô `--nho-nut-giua` 26 px | thêm mục mới | ít dòng nhất |
| D2 hàng trên Bán hàng | thay JSX 3 nút bằng MỘT hàng `.bh-hang-quan` (tên quán + 3 nút `.bh-nut-bd`: biểu tượng trên, chữ 10 px dưới); số đơn đang giao: máy tính `BanHangMoi` hiện KHÔNG có số này → không hiện số (đúng ràng buộc "không gọi thêm máy chủ"); MaGhep đổi kiểu nút, giữ nguyên hành vi | chia máy tính / điện thoại hai bố cục | chọn CÙNG kiểu cho cả máy tính (gọn hơn, một đoạn mã — ghi lý do ở Phát hiện) |
| D3 ThanhKhach | đổi placeholder + nhãn nút: chữ "Quét thẻ" bọc `<span className="bh-an-dt">` (ẩn ≤ 768 px), thêm `aria-label="Quét thẻ"`, nút ≥ 44 px | | hành vi không đổi |
| D4 menu "Thêm" | `menu.js` thêm `THEM_DIEN_THOAI` (Đơn App · Kho · Giao hàng · Màn khách · Quản lý, có `quyen`); Layout dựng ngăn kéo từ danh sách này (thanh bên giữ `mayTinh`); "Màn khách" → `navigate('/', { state: { moManKhach } })`, `BanHangMoi` truyền `moKhi` cho `MaGhep` (3–4 dòng) | bỏ mục Màn khách | luồng không phức tạp → giữ mục |
| D6 dải trống | MỘT bộ biến ở `:root` điện thoại: `--cao-thanh-duoi` (đo bằng Chrome), `--nho-nut-giua`, `--chua-duoi: cao + nhô + safe-bottom`; `.main-content padding-bottom: var(--chua-duoi)` và `.bh { height: calc(100dvh − safe-top − var(--chua-duoi)) }` — hai chỗ cùng ĐỌC một biến, tổng cuối = đúng 100dvh (không chừa hai lần) | giảm số 160 bằng tay | biến duy nhất; đột biến "trả lại 160" BẮT |
| E1–E2 màu / emoji | bảng đổi hex → biến (`#64748b`→`var(--phu)`, `#fee2e2`→`var(--do-nhat)` …) áp bằng script Python (F8: không str_replace tiếng Việt) rồi đọc lại diff; emoji trên nút → icon lucide `.ic`; lớp dùng chung thêm vào index.css cho mẫu lặp (thẻ số, nhãn trạng thái, ô nhập max-width) | viết lại từng màn | màn hay dùng: Hôm nay (Reports + DoiSoat), Đơn hàng, Đơn App, Giá bán (NhomGiaBan), Giờ mở cửa, Giao hàng (CaiDat/GiaoHang), cùng ba màn mới có ← (Mã giảm giá, Đơn thu, Hoàn tiền); Settings.jsx / InvoiceSettings / các thẻ còn lại → Phát hiện nếu quá ngân sách |
| B rà chụp | `viec/GIAO-DIEN-5/chup_man_hinh.js` (khuôn GON-MENU-2): máy chủ thật + kho tạm, chạy mọi route ở 390 · 820 · 1280, đo `scrollWidth`, chụp trước / sau | tay | lỗi phát hiện sửa bằng CSS chung |

Ước lượng: JSX/JS ~+250/−180, CSS ~+120/−30, thử ~+250, `dot_bien.py` ~+300 (chạy được từng tên).

## Ca thử ↔ mục nghiệm thu (`cong_cu/thu_GIAODIEN5.js`, đọc file; CSS đọc bằng bộ đọc chép từ thu_GIAODIEN4b; có chạy Chrome ở `chup_man_hinh.js`, không vào `npm test`)
| Mục | Ca |
|---|---|
| A1 | `NutLui.jsx` tồn tại; cao ≥ 44 px (CSS `.nut-lui`); `aria-label`; ≤ 768 px chữ ẩn; hook ghi đường trước ở Layout |
| A2 | mỗi màn Mã giảm giá · Hoàn tiền · Mẫu hoá đơn · Đơn thu · Cài đặt · Giao hàng có `<NutLui` đúng `den`; màn menu chính KHÔNG; Settings không còn `<Link to="/quan-ly">← Quản lý` |
| A3 | ca ĐỎ trên gốc; đột biến "bỏ NutLui từng màn" (6) + đối chứng |
| B1 | `chup_man_hinh.js` ra `ra_soat.md` bảng (màn · cỡ · lỗi · ảnh · sửa / để lại) |
| B2 | ca CSS cho từng lỗi sửa (xem `ra_soat.md`) |
| C1 | `thu_GIAODIEN3/4/4b` xanh; `ban_mau_pos/chay_thu.sh` 186/0 |
| D1 | `DIEN_THOAI` đủ quyền = Hôm nay · Đơn · Bán hàng · Khách · Thêm; thiếu `view_reports` = Đơn · Bán hàng · Khách · Thêm (dựng THẬT `dungMenu` bằng esbuild); Layout gắn lớp tròn; CSS tròn 58 px viền vàng nhô 26 px |
| D2 | JSX hàng trên: tên quán + 3 nút; nút `flex: none`, không xuống dòng; 360 px: tổng chiều rộng tối thiểu ≤ 360 − lề (tính từ CSS) + Chrome đo |
| D3 | placeholder đúng chữ; `aria-label="Quét thẻ"`; ≤ 768 px chỉ icon; máy tính còn chữ |
| D4 | `THEM_DIEN_THOAI` không chứa `/`, `/hom-nay`, `/orders`, `/customers`; có đủ 5 mục theo quyền; `MAY_TINH` vẫn 7 mục; ngăn rộng 78 % |
| D5 | ảnh 360 / 390 trước / sau |
| D6 | một biến duy nhất; `.bh` không còn số `160px`; Chrome 390 × 844 / 360: `vùng món.bottom + nhô ≈ thanh dưới.top` (≤ 4 px) giỏ trống / có món / có khung giao; cuộn được tới món cuối; đột biến trả 160 / bỏ biến khỏi `.main-content` BẮT |
| E1–E3 | các màn ưu tiên: 0 hex trong `style={{` (ngoại lệ có lý do ở danh sách trong bài), 0 emoji ở nút, ≥ 1 lớp chung; chụp 390 / 1280 |

## Luồng hợp lệ phải KHÔNG bị chặn / vỡ (K5)
- Màn menu chính (Hôm nay, Đơn, Khách, Kho, Quản lý, Đơn App, Bán hàng) KHÔNG có ←; ← ở Mã giảm giá vẫn về Quản lý khi mở thẳng bằng URL (không có lịch sử).
- Thanh bên máy tính vẫn đủ 7 mục, thứ tự cũ; thanh dưới nhân viên không có `view_reports` vẫn có Bán hàng tròn ở giữa dãy 4.
- Ngăn "Thêm" vẫn có tên quán, người dùng, Đăng xuất; Đơn App vẫn có số đỏ (nền vàng).
- Quét thẻ trên điện thoại vẫn mở ô quét; trống = khách lẻ, không tạo khách (luật 6); nút Giao hàng vẫn mở `/giao-hang`; Màn khách vẫn mở khung mã ghép (cả từ nút lẫn từ menu Thêm).
- Màn Bán hàng máy tính: không đổi chiều cao `.bh` (≥ 769 px).

## Đường song song (K4)
- Mọi chỗ cùng khuôn "mở màn con không có lối lui": `grep -n "to=\"/quan-ly\"\|navigate(-1)\|← "` (đã làm: Customers.jsx:425 [vùng Cấm], Kho/* [vùng Cấm], Settings.jsx:752) và mọi route của `App.jsx` không có trong `menu.js` (`/discount-codes /refunds /invoice-settings /don-thu /giao-hang /settings`).
- `.bh height` có thể còn ở màn khác: `grep -n "100dvh\|100vh" client/src` (Kho, Đơn, Khách, Hôm nay — D6 rà cùng khuôn).
- `bottom-nav` / `mobile-menu` / `NoiDungMenu` dùng ở: Layout.jsx hai chỗ → đổi một lượt; bài cũ canh: `thu_BH2.js` F2/F3 (thứ tự cũ → bài SỬA thường), `thu_GIAODIEN4b.js` E2 (menu kéo ra dùng chung khối), `thu_GONMENU*`.
- Bài tĩnh quét `style={{` / emoji: `thu_GIAODIEN4/4b` (mốc emoji các file đã làm) — không để E làm bể.

## Đột biến (viec/GIAO-DIEN-5/dot_bien.py) — chạy được từng tên, có đối chứng
BV-/VS- cho: từng màn bỏ NutLui (6), NutLui nhỏ < 44 px, ← luôn `navigate(-1)` (vá sai), ttên đích sai; thứ tự thanh dưới cũ, mất lớp tròn, tròn không nhô; hàng trên BanHang xuống dòng / nút co; menu Thêm chứa Bán hàng; trả lại số 160; bỏ biến khỏi `.main-content`; hex trở lại trong màn E. Bảng đầy đủ ở `trang_thai.md`.

## Thử tay (C3, báo cáo)
(1) Điện thoại: Quản lý › Mã giảm giá → có ← ở trên, bấm về Quản lý. (2) Bán hàng › Giao hàng → ← về Bán hàng. (3) Điện thoại: thanh dưới có nút tròn "Bán hàng" ở giữa; Bán hàng không còn dải trống phía dưới món.
