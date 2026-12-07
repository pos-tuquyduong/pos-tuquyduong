# IN-CHU-1 — kế hoạch

Việc thường (đổi chữ trên màn) — phiếu dặn chạy thẳng, không chờ duyệt.

## Code đã đọc (main 4240f480 / nhánh 206d750)
- `client/src/pages/InvoiceSettings.jsx:278-291` `SectionHeader` vẽ `<span>{title}</span>`; 7 chỗ gọi: `:828` HEADER, `:965` ĐƠN HÀNG,
  `:1012` KHÁCH HÀNG, `:1065` BẢNG SẢN PHẨM, `:1103` THANH TOÁN, `:1144` CHỮ KÝ, `:1179` FOOTER; chú thích JSX `:824 :961 :1008 :1061 :1099 :1140 :1175`.
- `id` của khối (`header`, `order_info`, … `footer`) là khoá cài đặt (`config.align.<id>`, `expandedSections.<id>`) — KHÔNG đổi.
- K4: `grep -rn 'HEADER\|FOOTER' client/src` → ngoài 4 dòng trên chỉ còn `client/src/components/InvoicePreview.jsx:142, :624` — chú thích
  JSX của khung tờ in (không hiện trên màn, không phải lời hướng dẫn; phiếu cấm đổi phần in ra giấy) → để nguyên.
  Không bài thử cũ nào khoá chuỗi tiêu đề cũ (`grep -rn 'HEADER\|FOOTER\|BẢNG SẢN PHẨM\|CHỮ KÝ\|SectionHeader' cong_cu kiem_tra_truoc_khi_giao.js` rỗng —
  các chữ "THANH TOÁN" trong thu_HD1 / thu_HDKH1 là chữ IN trên tờ, không đụng).

## Đo trước khi chọn (Chromium 390 px, gia_lap, dist hiện tại, gán chữ mới vào DOM)
Khối có 4 nút căn lề (đang mở, ≤ 640 px nút 44 px) — "Đơn hàng", "Chữ ký" — chữ mới gãy thành "Đơn hàng — in trên / bill".
Không tràn ngang (scrollWidth = clientWidth = 356, trang 390).

## Phương án
- A: chỉ đổi 7 chuỗi + 7 chú thích (~14 dòng). Chạy đúng, nhưng 2 khối gãy xấu "in trên / bill" ở điện thoại.
- B: A + `SectionHeader` tách đuôi " — …" vào một span `white-space: nowrap` (+~4 dòng) → hẹp thì xuống dòng ở dấu "—", đuôi liền một khối.
**Chọn B** (thêm ~4 dòng): phiếu đòi "vừa điện thoại 390 px"; đuôi gãy là đúng chỗ người dùng đọc nhầm. Chuỗi đầy đủ vẫn nằm nguyên trong `title`
(grep được, khớp phiếu từng chữ).

## Bài thử `cong_cu/thu_INCHU1.js` (ánh xạ nghiệm thu)
SỐ CA (tất định, chạy được với `--goc <bản sao>` cho đột biến):
- A1a–g (A1): từng `id` → `title` đúng chữ phiếu (so BẰNG).
- A2 (A1 "không đổi khoá"): đúng 7 `SectionHeader`, `id` đúng thứ tự cũ.
- A3a/b (A1 390 px, phần dựng thật bằng esbuild + react-dom/server): `SectionHeader` vẽ ra đúng chữ; đuôi " — in trên bill" nằm trong phần tử nowrap.
- A3c (K5): tiêu đề không có " — " vẽ nguyên chữ, không đuôi rỗng / "undefined".
- A4 (A2, A3): bỏ chú thích, `client/src/**/*.jsx` không còn chữ `HEADER` / `FOOTER`.
- A5a/b (A1 chú thích JSX): hết 7 chú thích tiếng Anh cũ; mỗi tên khối mới có trong một chú thích JSX.
- A6: bộ kiểm gọi bài này.
Ngoài SỐ CA (✓/✗ riêng, đỏ vẫn thoát 1, thiếu điều kiện → CHƯA KIỂM — số ca giống nhau có / không Chromium):
- D (A1 390 px, dist đã build): Chromium 390 px, chữ thật 7 khối, không tràn ngang, đuôi một dòng.
- S (A3 "không file nào ngoài Phạm vi đổi"): file của các commit `IN-CHU-1:` ⊆ {viec/IN-CHU-1/, InvoiceSettings.jsx, client/dist/, cong_cu/thu_INCHU1.js, kiem_tra_truoc_khi_giao.js}.

Luồng phải KHÔNG đổi (K5): `id` / khoá cài đặt, chữ in trên tờ (InvoicePreview không đổi — S canh), tiêu đề không có " — " (A3c).

## Đột biến (`viec/IN-CHU-1/dot_bien.py`)
11 đột biến (bảng chỗ vá → đột biến ở `trang_thai.md`): VS-DUOI-GAY · VS-CACH-TRONG-SPAN · VS-TACH-SAI · VS-DUOI-RONG · VS-HEADER-CU-CON · VS-DOI-KHOA ·
VS-FOOTER-FILE-KHAC · BV-TIEU-DE-CU · BV-CHU-THICH-CU · BV-DUOI-BO · BV-BO-KIEM. (Bản đầu kế hoạch ghi 6; thêm sau vòng sửa và soát độc lập.)
