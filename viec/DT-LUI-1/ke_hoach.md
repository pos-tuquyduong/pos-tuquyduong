# DT-LUI-1 — kế hoạch (06.12.2026)

Việc thường (giao diện) → không chờ duyệt. Đọc code thật trong lượt này: `NutLui.jsx` (toàn file), `Kho/index.jsx:119-124`, `QuanLy.jsx:27-35`,
`DonApp.jsx:56-60`, `TramIn/index.jsx:97-102`, `Reports.jsx:131-134`, `index.css:181-183 · 234 · 682-722`, `App.jsx:68-101`, `QuanLy/menu.js:15-35`.

## Phần 1 — nút ← (A1, A2)
Màn KHÔNG nằm trên thanh dưới và chưa có ←: **Kho · Quản lý · Đơn App · Trạm in (2 nhánh return) · Báo cáo khi mở ở `/reports`**.
(Bảng đầy đủ mọi route ở `trang_thai.md` mục A1.)

Không có cờ nào mở lại ngăn "Thêm": ngăn là `useState` cục bộ trong `Layout.jsx` (`mobileMenuOpen`), và `Layout.jsx` bị cấm đụng (phiếu
mục KHÔNG làm). Nên theo đúng phiếu: "không thì về màn trước theo quyetDinhLui".

| | Phương án A | Phương án B |
|---|---|---|
| Cách | NutLui thêm 2 prop tuỳ chọn: `veTruoc` (lùi một bước lịch sử nếu có màn trước, không thì đi tới `den`) và `chiDienThoai` (máy tính giữ nguyên — đã có thanh trái). `quyetDinhLui(truoc, den, veTruoc = false)` — tham số MẶC ĐỊNH nên lời gọi cũ của 6 màn không đổi (K6). | Mỗi màn dùng `<NutLui den="/" ten="Bán hàng">` cố định, không prop mới |
| File / dòng | NutLui.jsx +3, index.css +4, 5 màn × 1–2 dòng ≈ 20 dòng | 5 màn × 1 dòng ≈ 8 dòng |
| Rủi ro | thêm prop | Kho mở từ Đơn hàng bấm ← lại nhảy về Bán hàng, không về chỗ vừa ở; trên máy tính hiện thêm nút thừa |

**Chọn A** — B làm sai chỗ quay về (đúng cái chủ quán than) và đổi máy tính (phiếu bảo giữ nguyên). Mọi chỗ gọi `quyetDinhLui` / mọi
đường argv: chỉ `NutLui` gọi (grep: 1 chỗ), nên tham số mặc định đủ (K4).

Nhãn: màn dùng `veTruoc` thì `ten="màn trước"` → aria-label "Quay lại màn trước" (không hứa tên nơi tới vì nơi tới là màn bất kỳ trước đó; máy tính thấy chữ "← màn trước" ở Trạm in và /reports, hai màn không có `chiDienThoai`); màn cũ giữ `Quay lại <tên>`. Mã không đổi nhãn aria của NutLui nên các phép cũ của GIAO-DIEN-5 (A1j) vẫn khoá đúng.

## Phần 2 — chống tự phóng iPhone (A3)
Một luật chung trong khối `@media (max-width: 768px)` của `index.css` thay dòng 721:
`input, select, textarea, .input, .select, .form-input { font-size: 16px !important; }` (+ `padding` giữ nguyên ở dòng cũ).
`!important` có chủ ý: grep K4 thấy 3 ô nhập có `fontSize` nội dòng nhỏ hơn 16 (`Orders.jsx:534,538` · `Settings.jsx:884`) NGOÀI Phạm vi, và
`.login-field input` 0.95rem — style nội dòng chỉ thua `!important`. Một luật phủ cả những ô sau này. Không đổi viewport (giữ phóng tay).

| | A: `!important` một luật | B: sửa từng ô |
|---|---|---|
| dòng | ~3 | ~3 + phải sửa file ngoài Phạm vi + sót ô mới |
**Chọn A.**

## Bài thử `cong_cu/thu_DTLUI1.js` ↔ Nghiệm thu
- A1 bảng route: mọi `<Route path=…>` trong App.jsx phải có trong bảng của bài (route mới → bài đỏ, buộc người sau xếp loại); loại "thanh dưới" đối chiếu `dungMenu` thật (esbuild).
- A2 từng màn có `<NutLui … veTruoc>` + import + nằm trong `tieu-de-hang`; Kho / Quản lý / Đơn App có `chiDienThoai`, Trạm in / Báo cáo không; Báo cáo chỉ khi `pathname === '/reports'`; 2 nhánh của Trạm in; màn trên thanh dưới (Bán hàng, Đơn, Khách, `/hom-nay`) KHÔNG có.
- `quyetDinhLui` dựng thật: ca mặc định (không đối số) giữ như cũ; `veTruoc` + có màn trước → -1; `veTruoc` + không có → `den` (mở bằng đường dẫn / tải lại).
- CSS `.nut-lui.nut-lui-dt`: 390 hiện, 768 hiện, 769 / 1280 ẩn.
- A3: 6 bộ chọn ở 390 px ≥ 16 px VÀ `!important`; không còn luật font-size < 16 cho ô nhập trong khối điện thoại; 1280 px không ép; ngưỡng ngay trên/dưới 16 (parser tự thử); viewport không khoá phóng; mọi `fontSize` nội dòng < 16 trên ô nhập phải nằm dưới luật `!important`.
- Luồng hợp lệ KHÔNG bị chặn (K5): màn cũ vẫn `quyetDinhLui` như cũ; 6 màn cũ vẫn NutLui; `thu_GIAODIEN5` A2h (bản cũ cấm NutLui ở Đơn App / Quản lý / Báo cáo) **đổi** vì chủ quán duyệt đổi hành vi (phiếu A2) → bài SỬA thường, đỏ trên gốc.

Đường song song (K4): `quyetDinhLui` chỉ 1 nơi gọi; ô nhập có 3 nguồn cỡ chữ (lớp, thẻ trần, nội dòng) — luật `!important` phủ cả 3; `.input` ở `index.css:234` (máy tính) giữ nguyên.
Ngân sách: ≈ 25 dòng code + ≈ 150 dòng thử (phiếu: 80 + 150).
