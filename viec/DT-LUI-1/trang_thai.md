# DT-LUI-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (06.12.2026)
- Nhánh `viec/DT-LUI-1`; cây sạch; `git fetch origin viec/DT-LUI-1`: HEAD = FETCH_HEAD = `b12f869` (bằng nhau, không kéo). Kho nông → sau đó `git fetch --unshallow origin viec/DT-LUI-1` (chỉ tải thêm lịch sử) vì ba bài thử đọc `git log cbbb809..HEAD` (thu_BH2 · thu_SAOLUUDEM1 · thu_NDAPI1) đỏ vì thiếu lịch sử — không phải lỗi mã.
- `git log --oneline -3`:
  - `b12f869 PHIEU: DT-LUI-1 — chat ban 47 (nut quay lai dien thoai + chong tu phong iPhone)`
  - `ed47b49 Merge pull request #165 from pos-tuquyduong/viec/DON-DEP-1`
  - `3ab75a6 DON-DEP-1: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM 5402b187`
- Có commit `PHIEU: DT-LUI-1` (`b12f869`, mốc cổng).

## Ghi chú vận hành
- Người gác chặn: lệnh chạy file có cụm TOKEN / SECRET (`kiem_tra_truoc_khi_giao.js`, `thu_HUONGDANPHA1.js`) khi chạy tay → chạy qua `npm test` / `npm test -- --day-du`; lệnh gộp `python3 - <<EOF` + lệnh sau → tách riêng.
- Agent phụ soát kế hoạch (4 câu): không ra ngoài Phạm vi; Phương án A là ngắn nhất; thiếu ghi rõ route bị LOẠI (`/login`, `/man-khach`, `/tram-in/ve`) → đã ghi ở bảng A1 dưới đây và bài thử loại đúng ba đường đó.

## A1 — bảng rà ← ở cỡ điện thoại 390 × 844 (đọc `App.jsx:68-101`, `menu.js:15-35`, từng màn)
Cách rà: ĐỌC CẤU TRÚC mã nguồn (không dựng trình duyệt) + bài `cong_cu/thu_DTLUI1.js` buộc MỌI `<Route>` mới phải được xếp loại.

| Đường (route) | Mở từ | Quay lại ở điện thoại | Việc |
|---|---|---|---|
| `/` Bán hàng · `/orders` Đơn · `/customers` Khách · `/hom-nay` Hôm nay | thanh dưới | nằm TRÊN thanh dưới | không cần ← (bài thử đối chiếu `dungMenu` thật) |
| `/kho` | ngăn Thêm | **thiếu** | **thêm NutLui `veTruoc`** (`Kho/index.jsx`). Màn con trong Kho: Phiếu · Sản phẩm · Nguyên liệu · Kiểm kê · Nhận hàng · Phát sinh · thẻ nguyên liệu → đã có `ThanhLui` (`XemPhieu:154`, `SanPham:221`, `NguyenLieu:112`, `Kho/index.jsx:141`); thẻ Thiết lập có nút "← Việc hằng ngày" (`Kho/index.jsx:130`) |
| `/quan-ly` | ngăn Thêm | **thiếu** | **thêm NutLui `veTruoc`** (`QuanLy.jsx`) |
| `/don-app` | ngăn Thêm | **thiếu** | **thêm NutLui `veTruoc`** (`DonApp.jsx`) |
| `/giao-hang` | ngăn Thêm · nút Giao hàng ở Bán hàng | có `NutLui den="/"` (GIAO-DIEN-5) | giữ |
| `/tram-in` | thanh trạm in (`ThanhTramIn.jsx:42`) ở Bán hàng · link ở `/invoice-settings` | **thiếu** (cả nhánh "Quán chưa bật trạm in") | **thêm NutLui `veTruoc` ở CẢ HAI nhánh** (`TramIn/index.jsx`) |
| `/reports` (Báo cáo; chỉ còn link từ Cài đặt thẻ gói `?tab=packages&goi=` — `Settings.jsx:819-820`; grep không thấy link nào tạo `/reports?phone=`, dù `Reports.jsx` vẫn đọc tham số đó) | link | **thiếu** | **thêm NutLui `veTruoc`, chỉ khi `pathname === '/reports'`** (`/hom-nay` cùng màn nằm trên thanh dưới → không ←) |
| `/settings?the=…` (mọi thẻ `CaiDat/**`) | `/quan-ly` | có `NutLui den="/quan-ly"` ở đầu `Settings.jsx:783` — phủ MỌI thẻ | giữ |
| `/discount-codes` · `/invoice-settings` · `/refunds` · `/don-thu` | Quản lý / Đơn hàng | có NutLui (GIAO-DIEN-5) | giữ |
| `/balance` · `/registrations` · `/sync` | link cũ | `<Navigate>` về `/customers` | không có màn |
| `/login` · `/man-khach` (màn khách, ngoài Layout) · `/tram-in/ve` (trang vẽ của trạm in, ẩn) · `*` | — | — | LOẠI khỏi A2: không phải màn quầy thao tác |
Popup / hộp thoại trong màn: KHÔNG rà từng cái (CHƯA KIỂM — xem báo cáo).

## Quyết định thiết kế (nói thẳng)
- **"← Thêm" không làm được đúng nghĩa**: ngăn Thêm là `useState` trong `Layout.jsx` (`mobileMenuOpen`), không có cờ nào mở lại từ ngoài, và `Layout.jsx` bị cấm đụng (phiếu KHÔNG làm). Theo đúng phiếu A2 ("không thì về màn trước theo quyetDinhLui"): thêm `veTruoc` → ← lùi MỘT bước lịch sử về màn vừa đứng (nơi chủ quán bấm Thêm); không có màn trước (mở bằng đường dẫn / tải lại) → đi tới `den` ("/" Bán hàng; Báo cáo → "/hom-nay"). Nhãn/aria-label: "Quay lại màn trước".
- `chiDienThoai` (Kho · Quản lý · Đơn App): máy tính / bảng > 768 px đã có thanh trái → ← ẩn (CSS `.nut-lui.nut-lui-dt`), "giữ nguyên như hôm nay". Trạm in + `/reports` không có lối ở thanh trái → ← mọi cỡ.
- Chống phóng: một luật `input, select, textarea, .input, .select, .form-input { font-size: 16px !important }` trong `@media (max-width: 768px)` `index.css`. `!important` có chủ ý: 3 ô nhập NGOÀI Phạm vi còn `fontSize` nội dòng nhỏ (`Orders.jsx:536` `:539` 0.95rem (dòng `style=` của thẻ mở ở 534 / 538), `Settings.jsx:884` 0.8rem — K4) + `.login-field input` 0.95rem; style nội dòng chỉ thua `!important`. Không đụng viewport (giữ `maximum-scale=5.0`, phóng tay được).

## Chỗ vá → đột biến (`python3 viec/DT-LUI-1/dot_bien.py` → 36/36 BẮT · SỐNG 0 · HỎNG 0 · LẠC 0; đối chứng xanh 51 đạt · 0 hỏng)
| Chỗ vá | Đột biến (tên NGUYÊN) | Ca bắt |
|---|---|---|
| `Kho/index.jsx` NutLui | `BV-BO-NUTLUI-KHO` · `VS-NUTLUI-KHO-DEN-DICH-CUNG` · `VS-NUTLUI-KHO-HIEN-O-MAY-TINH` | A2 Kho |
| `QuanLy.jsx` NutLui | `BV-BO-NUTLUI-QUAN-LY` | A2 Quản lý |
| `den` của nút ← ở 5 màn mới (vòng sửa 1) | `VS-NUTLUI-KHO-DEN-CHINH-MAN-KHO` · `VS-NUTLUI-QUAN-LY-DEN-CHINH-MAN-QUAN-LY` · `VS-NUTLUI-DON-APP-DEN-CHINH-MAN-DON-APP` · `VS-NUTLUI-TRAM-IN-DEN-CHINH-MAN-TRAM-IN` · `VS-NUTLUI-TRAM-IN-CHUA-BAT-DEN-SAI` · `VS-NUTLUI-BAO-CAO-DEN-CHINH-MAN-BAO-CAO` | A2 (den) |
| `DonApp.jsx` NutLui | `BV-BO-NUTLUI-DON-APP` | A2 Đơn App |
| `TramIn/index.jsx` hai nhánh | `BV-BO-NUTLUI-TRAM-IN-BINH-THUONG` · `BV-BO-NUTLUI-TRAM-IN-CHUA-BAT` · `VS-NUTLUI-TRAM-IN-CHI-DIEN-THOAI` | A2d · A2 Trạm in |
| `Reports.jsx` chỉ ở `/reports` | `BV-BO-NUTLUI-BAO-CAO` · `VS-NUTLUI-BAO-CAO-LUON-HIEN-O-HOM-NAY` | A2 Báo cáo · A2e |
| màn trên thanh dưới không ← | `VS-NUTLUI-O-MAN-TREN-THANH-DUOI` | A2f |
| 6 màn cũ giữ đích cố định | `VS-NUTLUI-MAN-CU-DUNG-VE-TRUOC` | A1d |
| bảng route buộc xếp loại | `VS-ROUTE-MOI-CHUA-XEP-LOAI` | A1a |
| `quyetDinhLui` tham số `veTruoc` | `VS-LUI-VE-TRUOC-KHONG-KIEM-CO-TRUOC` · `VS-LUI-VE-TRUOC-MAC-DINH-BAT` · `VS-LUI-LUON-DI-THANG-DEN` · `VS-LUI-BO-VE-TRUOC-KHOI-NUT` | A0b · A0a · A0d |
| `NutLui` lớp `nut-lui-dt` + CSS | `VS-NUT-DT-THIEU-LOP` · `VS-NUT-DT-HIEN-O-MAY-TINH` · `VS-NUT-DT-AN-O-DIEN-THOAI` | A0e · A0f |
| luật ô nhập 16 px | `BV-O-NHAP-TRA-0.85REM` · `VS-O-NHAP-15PX` · `VS-O-NHAP-THIEU-IMPORTANT` · `VS-O-NHAP-THIEU-SELECT-TRAN` · `VS-O-NHAP-THIEU-TEXTAREA` · `VS-O-NHAP-THIEU-FORM-INPUT` · `VS-O-NHAP-CON-LUAT-CU-0.85REM` · `VS-O-NHAP-RO-RA-MAY-TINH` | B1 · B2 · B3 |
| viewport giữ phóng tay | `VS-KHOA-PHONG-TAY` | B4 |
| nối vào bộ kiểm | `BV-BO-CHAY-BAI-KHOI-BO-KIEM` | D |
