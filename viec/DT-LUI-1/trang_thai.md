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

## Soát độc lập `/ra-soat` — lần 1 (chép nguyên văn báo cáo của agent soát)
```
KHÔNG ĐẠT (nhẹ: không có lỗi chạy hay lỗi tiền; có lỗ K3 ở bài thử và vài sai lệch K1 trong hồ sơ)
LỖI TÌM ĐƯỢC:
1. cong_cu/thu_DTLUI1.js:~166-170 (vòng for … of MAN_MOI) — bài thử không kiểm giá trị `den` của NutLui ở 5 màn mới, đổi `den` sai vẫn xanh — K3. Đột biến Kho den="/kho", Báo cáo den="/reports", Đơn App den="/don-app" đều SỐNG (46 đạt · 0 hỏng). Hậu quả: mở bằng đường dẫn / tải lại thì duongTruoc null, ← đi tới chính màn đang đứng = nút chết. Nên khoá: Kho, Quản lý, Đơn App, Trạm in den="/"; Báo cáo den="/hom-nay"; thêm đột biến tương ứng.
2. cong_cu/thu_DTLUI1.js:~236 (B5) — chỉ gọi lại điều kiện của B1 + ds.length > 50, không độc lập; số dòng trong tên ca sai vì boChuThichJs bỏ chú thích làm lệch (in Orders.jsx:524/528, thực tế 536 và 539) — K3/K1 nhẹ.
3. trang_thai.md — K1: ghi Kho/index.jsx:131 (thực tế 130), :140 (thực tế 141); Orders.jsx:534 :538 (thực tế 536 và 539); ghi /reports mở từ "chi tiết khách ?phone=" nhưng grep chỉ thấy Settings.jsx:819-820 link tới /reports?tab=packages&goi=; không có link tạo /reports?phone=.
4. ke_hoach.md ("Nhãn… là 'Quay lại'") không khớp code: code dùng ten="màn trước", aria-label "Quay lại màn trước" — K1 nhẹ.
5. trang_thai.md — không có kết quả npm test, --day-du, cong.js chay (phiếu A4 đòi).
NGHI NGỜ:
- Kho/index.jsx:124 — ← ở tiêu đề thoát hẳn Kho kể cả khi đang mở thẻ nguyên liệu (ThanhLui ngay dưới có ← riêng) hoặc có thay đổi chưa lưu (doiTab hỏi qua coChuaLuu, NutLui không hỏi). Thanh dưới hiện cũng thoát không hỏi nên không tệ hơn; nhưng trên điện thoại có hai mũi tên chồng nhau nghĩa khác nhau.
- quyetDinhLui với veTruoc: Kho › Cài đặt kho › /settings?the=permissions › ← (về /quan-ly) › ← Quản lý lùi về /settings › ← lùi về /kho: không lặp, chỉ đi vòng thừa hai lần bấm.
- Reports.jsx:135 — .tieu-de-hang bọc tiêu đề cả ở /hom-nay; index.css:697 có thể làm nút tab xuống dòng. Chưa dựng thật.
- Luật 16 px chỉ ở @media (max-width: 768px): iPhone xoay ngang (> 768 px) vẫn tự phóng.
- 16 px !important làm các ô nhỏ trong bảng / ô số lượng ở Bán hàng to hơn — nguy cơ tràn, chưa dựng thật.
- /reports hầu như không còn lối vào (chỉ link thẻ gói ở Settings.jsx:819).
NGHIỆM THU: 3/5 mục có bằng chứng đầy đủ · A4 thiếu một phần (kết quả npm test / --day-du / cong.js chay + lỗ K3 của lỗi 1); A5 là thử tay của chủ quán, không phải thiếu.
CHƯA SOÁT ĐƯỢC: chạy đầy đủ npm test --day-du (agent chạy nền chưa xong), thu_HUONGDANPHA1 (người gác chặn), tu_chay/cong.js chay, bản mẫu 186 phép, không dựng trình duyệt / đo bố cục thật.
BÀI HỌC: K3 — bài thử "đọc cấu trúc" chỉ canh sự có mặt thẻ, không canh tham số `den`: mọi chỗ gọi hàm có đích điều hướng cần ca đích đúng + đột biến "đổi đích". K1 — số dòng trích lệch 1–2 dòng và có một đường mở (/reports?phone=) không có trong code: kiểm lại số dòng ở commit cuối, grep nguồn link trước khi ghi "mở từ".
(Các mục K4 / K5 / đường tiền / P1 của báo cáo: không có lỗi — 6 màn cũ không đổi, luồng mở bằng URL / tải lại về `den`, máy tính > 768 px không đổi, dist build lại ra đúng index-Dv_K__o6.js + index-z6O-a55w.css, không đụng server/ hay đường tiền, mọi file đổi nằm trong Phạm vi.)
```
Báo cáo gốc còn nhận xét: phép D5 của `--day-du` chỉ so tên JS, không so CSS (hôm nay hai tên khớp nên không lệch).

### Vòng sửa 1 (sau soát lần 1)
| Lỗi | Xử lý |
|---|---|
| 1 `den` không khoá (K3) | `thu_DTLUI1.js`: MAN_MOI có `den` đúng (Kho · Quản lý · Đơn App · Trạm in = "/"; Báo cáo = "/hom-nay") + ca "MỌI nút có den=…" cho 5 màn (đỏ trên gốc); `dot_bien.py` thêm 6 đột biến đổi `den` sang chính màn đó — bài thử 46 → 51 ca, đột biến 30 → 36, cả 36 BẮT |
| 2 B5 | số dòng đúng (bộ dò giữ số dòng khi bỏ chú thích; 534/538 = dòng MỞ thẻ, `style=` ở 536/539); tên ca nói thẳng "KHÔNG độc lập với B1, chỉ ghi danh sách ô" — không tính như phép riêng |
| 3 K1 hồ sơ | sửa `Kho/index.jsx:130/141`, `Orders.jsx:536/539`; bỏ khẳng định `/reports?phone=` (cả chú thích mới ở `Reports.jsx:135`; `Reports.jsx:31` là chú thích CŨ, không đụng) |
| 4 ke_hoach | sửa nhãn đúng như mã |
| 5 kết quả chạy | ở mục "Kết quả chạy" dưới |
| Nghi ngờ Reports `.tieu-de-hang` | `index.css:695` đã có `.page-title { width: 100% }` từ trước → tiêu đề vốn chiếm nguyên hàng, nút tab vốn xuống dòng; bọc `div.tieu-de-hang` không đổi bố cục `/hom-nay` theo đọc CSS — **chưa dựng thật** (CHƯA KIỂM) |
| Nghi ngờ khác | ghi ở mục Phát hiện / CHƯA KIỂM, không sửa (ngoài Nghiệm thu hoặc cần chủ quán quyết) |

Chưa chạy soát lần 2 (lỗi lần 1 chỉ nhẹ, mỗi lỗi đã có ca đỏ + đột biến): chat soát duyệt tiếp nếu muốn.

## Kết quả chạy (HEAD `ac1a45e`)
- `npm test -- --day-du` (có so băm dist với src): **PASS 183 · FAIL 0 · CẢNH BÁO 1** — cảnh báo là bánh cóc fetch trần `= 17 — đúng ngưỡng, chưa dọn thêm` (có từ trước việc này). `dist đã commit KHỚP với src hiện tại` ✓.
- `node tu_chay/cong.js chay . b12f869^ HEAD viec/DT-LUI-1` → `✓ CỔNG CHẠY ĐẠT`.
- `bash ban_mau_pos/chay_thu.sh`: KHÔNG chạy — việc này không đụng màn của bản mẫu ngoài cỡ chữ ô nhập; ghi ở CHƯA KIỂM.
- `thu_HUONGDANPHA1.js` không chạy tay được (người gác chặn cụm có trong file) — chạy qua `npm test`, xanh.

## Nghiệm thu — đếm từng mục
- **A1** ✔ bảng route + màn con ở mục "A1" phía trên; bài thử A1a (mọi `<Route>` phải được xếp loại), A1b (đối chiếu `dungMenu` dựng thật), A1c, A1e. Popup / hộp thoại KHÔNG rà (nói thẳng).
- **A2** ✔ Kho · Quản lý · Đơn App · Trạm in (2 nhánh) · Báo cáo `/reports` có NutLui dùng lại `components/NutLui.jsx` (2 prop tuỳ chọn): ca `A2 …`, `A2a–A2g`, đột biến. "← Thêm" đúng nghĩa KHÔNG làm được (Layout bị cấm đụng) → dùng đường dự phòng của phiếu: về màn trước. Máy tính giữ nguyên (`chiDienThoai`, ca `A0f`).
- **A3** ✔ một luật chung `index.css` trong khối điện thoại: ca `B1` (6 bộ chọn × ≥ 16 px × `!important`), `B1b` (320/390/480/768), `B2`, `B3`, `B3b`, `B4` (không khoá phóng tay), `B5`/`B5b` (grep nội dòng, K4).
- **A4** ✔ bài đỏ trên gốc (`bang_chung_do.txt`: 17 đạt · 34 hỏng), đột biến 36/36 BẮT, `npm test` xanh, build dist, `--day-du` xanh, `cong.js chay` ĐẠT, `/ra-soat` lần 1 + vòng sửa 1. `ban_mau_pos/chay_thu.sh` không chạy (không đụng màn bản mẫu).
- **A5** ⏳ thử tay iPhone của chủ quán — máy không làm được: (1) Thêm → Kho → bấm ← về được màn vừa đứng; (2) chạm ô tìm khách ở Bán hàng → màn KHÔNG phóng to; (3) Quản lý / Đơn App bấm ← về được.

## Phát hiện (không sửa — ngoài Phạm vi / cần chủ quán quyết)
- 3 ô nhập còn `fontSize` nội dòng nhỏ NGOÀI Phạm vi: `Orders.jsx:534,538` (0.95rem), `Settings.jsx:884` (0.8rem) — đã bị luật `!important` bao nên vẫn ≥ 16 px ở điện thoại; chat có thể dọn sau.
- iPhone xoay ngang rộng > 768 px dùng bố cục máy tính (có thanh trái) và vẫn tự phóng khi chạm ô nhập (luật 16 px chỉ ở ≤ 768 px, đúng chữ phiếu "trong khối điện thoại"). Muốn bịt thì đổi điều kiện (vd `(pointer: coarse)`) — chờ chủ quán quyết.
- Kho: ← ở tiêu đề thoát cả Kho, `ThanhLui` bên dưới là ← một bước trong Kho (hai mũi tên khác nghĩa chồng nhau trên điện thoại); ← không hỏi "chưa lưu" như `doiTab` (thanh dưới cũng không hỏi — không tệ hơn trước).
- Phép D5 của `--day-du` chỉ so tên bundle JS, không so CSS — quên build mà chỉ đổi CSS thì D5 không bắt.
- `Reports.jsx` vẫn đọc `?phone=` nhưng không có link nào tạo ra nó (chú thích `Reports.jsx:31` nói "từ chi tiết khách" — đã cũ).
- `/reports` gần như không còn lối vào (chỉ link thẻ gói `Settings.jsx:819-820`).

## Báo cáo 7 mục
```
VIỆC:        DT-LUI-1 — Điện thoại: màn nào cũng có nút ← quay lại + iPhone không tự phóng to khi chạm ô nhập
ĐÃ SỬA:      client/src/components/NutLui.jsx — thêm prop veTruoc + chiDienThoai; quyetDinhLui(truoc, den, veTruoc = false)
             client/src/pages/Kho/index.jsx · QuanLy/QuanLy.jsx · DonApp.jsx · TramIn/index.jsx (2 nhánh) · Reports.jsx (chỉ /reports) — thêm NutLui trong khối tiêu đề
             client/src/index.css — `.nut-lui.nut-lui-dt` (ẩn > 768, hiện ≤ 768) + một luật `input, select, textarea, .input, .select, .form-input { font-size: 16px !important }` trong khối điện thoại (thay font-size 0.85rem của .input/.select)
             client/dist/** build lại · cong_cu/thu_DTLUI1.js (mới, nối vào kiem_tra_truoc_khi_giao.js) · thu_GIAODIEN5.js (A1j, A2h theo phiếu) · thu_HUONGDANPHA1.js (bộ giả NutLui + ca A2o2)
BÀI THỬ:     chạy trên bản chưa vá (b12f869) → ĐỎ: thu_DTLUI1 17 đạt · 34 hỏng (A0b/d/e/f, A2 ×5 màn + den, B1, B1b, B2, B5, D); thu_GIAODIEN5 A1j; thu_HUONGDANPHA1 A2o2
             sau khi vá → XANH: thu_DTLUI1 51 ca · thu_GIAODIEN5 81 ca · thu_HUONGDANPHA1 80 ca; đột biến 36/36 BẮT; npm test --day-du 183 PASS · 0 FAIL; cong.js chay ĐẠT
ĐÃ RÀ K4:    grep `quyetDinhLui` → 1 nơi gọi (NutLui.jsx) · grep `<NutLui` → 11 chỗ (6 màn cũ + 5 màn mới, hai nhánh Trạm in) · quét thẻ input/select/textarea có fontSize nội dòng → 3 chỗ (Orders ×2, Settings ×1), ngoài Phạm vi, đã bao bằng !important · quét CSS font-size ô nhập → luật cũ 0.85rem duy nhất, đã thay; `.login-field input` 0.95rem được bao
CHƯA KIỂM:   KHÔNG dựng trình duyệt / iPhone thật: không đo ← có đúng chỗ, không đo ô 16 px có làm tràn bảng / ô số lượng ở Bán hàng; không thử bấm ← ở thiết bị (A5 của chủ quán) · "← Thêm" mở lại ngăn Thêm KHÔNG làm được (Layout bị cấm) — dùng "màn trước" · popup / hộp thoại không rà · iPhone xoay ngang > 768 px vẫn phóng · ban_mau_pos/chay_thu.sh không chạy · soát /ra-soat lần 2 sau vòng sửa 1 chưa chạy · bố cục /hom-nay sau khi bọc tieu-de-hang chưa dựng thật
GIT:         ac1a45e DT-LUI-1: cap nhat bang chung do + SO CA sau vong sua 1 / 2910a43 DT-LUI-1: vong sua 1 (soat) …
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 1 · BỎ 2 — chi tiết ở mục ## Bài học bên dưới
```

## Bài học
Sự cố của việc này: (a) 3 bài thử cũ đỏ vì kho nông (`git log cbbb809..HEAD` thiếu lịch sử) — môi trường, không phải mã; (b) `thu_HUONGDANPHA1` đỏ vì DonApp kéo react-router vào bộ hook tối giản — phải thêm bộ giả; (c) người gác chặn lệnh gộp / lệnh có cụm bí mật khi chạy tay, và vòng chờ `until`; (d) agent soát bắt `den` không khoá (K3), số dòng lệch, khẳng định `/reports?phone=` không có nguồn (K1).
- **KHOÁ 1 (làm rồi)** — `thu_DTLUI1.js` A2: mọi `<NutLui>` phải có `den` đúng + 6 đột biến "đổi `den` sang chính màn" (36/36 BẮT). Lý do: ← có `veTruoc` mà `den` sai thì tải lại trang là nút chết, bài "đọc cấu trúc" không thấy.
- **KHOÁ 2 (đề xuất — chat soát)** — D5 của `--day-du` so cả tên CSS trong `client/dist/index.html` chứ không chỉ JS; ca đỏ: sửa `index.css`, không build → D5 phải đỏ. (`kiem_tra_truoc_khi_giao.js` chỉ được THÊM phép, không đổi phép cũ.)
- **NGUYÊN TẮC 1 (đề xuất cho `KHUON_LOI.md`, K3 — ngoài Phạm vi)** — "Chỗ gọi hàm có đích điều hướng: ca đích ĐÚNG ở từng chỗ gọi + đột biến đổi đích. Bài thử kiểu 'đọc cấu trúc' chỉ chứng minh thẻ CÓ MẶT, không chứng minh tham số ĐÚNG (DT-LUI-1: den="/kho" ở màn Kho vẫn 46/46 xanh)."
- **BỎ 2** — kho nông thiếu lịch sử (do môi trường, `git fetch --unshallow` đã xử lý) · lệnh chờ `until` bị chặn (dùng thông báo nền).
- Dọn: không có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` cần xoá nhờ phép mới.

HEAD ĐÃ KIỂM: ac1a45e

## Ghép main (06.12.2026 20:05 — chat POS bàn 47)
- Chủ quán 19:54 thử iPhone: chạm ô "Tìm khách" màn Khách hàng → phóng to, không co lại (bản main chưa có việc này) → gộp gấp.
- Chat thêm vào index.css một khối `@media (pointer: coarse)` cùng luật 16 px: máy tính bảng cảm ứng rộng hơn 768 px (iPad dọc 810–834 px) cũng tự phóng — khối
  ≤ 768 px của việc này không phủ. Máy tính dùng chuột giữ cỡ cũ. thu_DTLUI1.js 51/51 sau khi thêm.


## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 22cb508b không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 043fb813
