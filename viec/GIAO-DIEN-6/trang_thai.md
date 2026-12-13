# GIAO-DIEN-6 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/GIAO-DIEN-6`; cây sạch; `git fetch origin viec/GIAO-DIEN-6`: HEAD = FETCH_HEAD = `16d3fb6` (không cần kéo).
- `git log --oneline -3` lúc mở phiên:
  ```
  16d3fb6 PHIEU: GIAO-DIEN-6 — tab Quản lý → Cài đặt, nút Thông tin quán & giờ mở cửa, bảng nhu cầu đứng yên tiêu đề
  961212f Merge pull request #227 from pos-tuquyduong/viec/TAM-DUNG-BH-2
  c1945ef PHIEU: TAM-DUNG-BH-2 — SỐ CA thu_TRAMMAC1 = 53 (cách đếm của A16, như TRAM-MAC-1 / TRAM-GON-1)
  ```
- Kho mây là kho NÔNG (bài BH2 G1 báo `bad revision cbbb809`) → đã `git fetch --unshallow` (chỉ tải lịch sử, không đổi file) rồi mới đếm SỐ CA.

## Quyết định chữ (lý do ghi theo phiếu)
- Tab `/quan-ly` → **"Cài đặt"** (menu máy tính, ngăn Thêm điện thoại, tiêu đề trang, 6 nút ← "Cài đặt", 2 câu chỉ đường "Cài đặt › …"). GIỮ: đường dẫn `/quan-ly`, tên vai trò "Quản lý" (Layout TEN_VAI_TRO, Settings TEN_VAI, Kho ViecHomNay), "Quản lý nhân viên / giá bán / kho" (động từ, màn khác).
- Tránh chữ lặp "Cài đặt › Cài đặt…": tiêu đề dự phòng `TEN_THE[tab] || 'Cài đặt'` → **"Chưa có mục nào"** (chỉ hiện khi tài khoản không có thẻ nào); `Cài đặt Hóa đơn` → **"In bill & tem"** (đúng chữ nút ở menu).
- Nút `Giờ mở cửa` → **"Thông tin quán & giờ mở cửa"**; tiêu đề `Thông tin quán · Giờ mở cửa` → cùng chữ. Từ khoá thêm `thong tin quan`, `ten quan`, `ho kinh doanh`; `gio mo cua` vẫn ra vì nằm trong tên nút; `gio hoat dong`, `dong cua` giữ.
- Rà 22 nút ↔ tiêu đề trang nó mở (bài thử B4 sinh từ `luoiQuanLy`): **lệch chữ chỉ có 3**, đã sửa chỉ chữ:
  | Nút | Tiêu đề trước | Tiêu đề sau |
  |---|---|---|
  | Giờ mở cửa → Thông tin quán & giờ mở cửa | Thông tin quán · Giờ mở cửa | Thông tin quán & giờ mở cửa |
  | Mã giảm giá | Mã chiết khấu (DiscountCodes.jsx) | Mã giảm giá |
  | In bill & tem | Cài đặt Hóa đơn (InvoiceSettings.jsx) | In bill & tem |
  19 nút còn lại khớp sẵn.

## Bảng nhu cầu (phần C) — vì sao chọn cách này
- Cuộn trang nằm ở CỬA SỔ (`.main-content` / `.page-content` / `.card` không có overflow). `overflow-x: auto` ép `overflow-y: auto` nên không thể "bỏ khung cuộn dọc mà vẫn cuộn ngang" → tiêu đề dính theo trang cần JS; bỏ.
- Chọn: khung `.nc-bang` tự `position: sticky; top: env(safe-area-inset-top)` (iPhone: dải nền cố định phủ vùng đó). **Bản đầu chỉ thêm sticky KHÔNG chạy** — agent soát kế hoạch chỉ ra khung là con cuối của khối cha nên không còn chỗ trượt, Chromium đo xác nhận (đầu cột trôi −326 px); lề / đệm dưới của khung hay của khối cha cũng KHÔNG tạo chỗ trượt (đo) — sticky chỉ trượt trong ô NỘI DUNG của khối cha. Bản chạy được: `NhuCau.jsx` thêm lớp `nc-goc` cho khối cha; `.nc-goc::after` cao bằng khung (chỗ trượt) + `margin-bottom` âm cùng cỡ (không để trống). Khung vẫn `max-height: 65vh` (NHUCAUBANG1 C1b ≤ 70% màn).
- Hệ quả (nói thẳng): khi kéo cả trang qua bảng, khung dính đỉnh thêm đúng một khung-cao (~65% màn) rồi trôi đi; trong lúc đó khối phía dưới (Thông báo cho khách…) chui xuống dưới khung.
- K4 — grep `sticky` toàn `client/src` (đọc lượt này): `index.css` 1097–1110 `.nc-bang` (chính việc này) · `Kho/kho.css:54,63` `.kho-chan` (bottom, không nằm trong khung cuộn) · `kho.css:127` `.kho-bang-sua .kho-cot-ten` (cột tên bảng sửa hàng loạt; khung `.kho-bang-sua-khung` chỉ `overflow-x`, KHÔNG có tiêu đề dính → không cùng lỗi) · `ManKhach/manKhach.css:23` `.mk-dong-tong` (bottom, màn khách). **Không bảng nào khác có tiêu đề dính trong khung overflow → không có chỗ thứ hai cần vá.**

## Bảng "chỗ vá → đột biến" (viec/GIAO-DIEN-6/dot_bien.py — 32 đột biến, chạy được từng tên, có đối chứng)
| Chỗ vá | Đột biến (BV = bỏ vá · VS = vá sai) | Ca bắt |
|---|---|---|
| menu.js máy tính "Cài đặt" | BV-MENU-MAY-TINH · VS-MENU-DOI-DUONG | A1 (A7) |
| menu.js ngăn Thêm | BV-MENU-NGAN-THEM | A2 |
| QuanLy.jsx tiêu đề | BV-TIEU-DE-TRANG | A3 |
| 6 nút ← | BV-NUTLUI-SETTINGS · -HOA-DON · -MA-GIAM-GIA · -THONG-BAO · -DON-THU · -NHAT-KY | A4 |
| 2 câu chỉ đường | BV-CHI-DUONG-KHO · BV-CHI-DUONG-THONG-BAO | A5 |
| tên vai trò giữ | VS-DOI-NHAM-VAI-TRO-LAYOUT · VS-DOI-NHAM-VAI-TRO-SETTINGS | A6 |
| không lặp chữ | VS-TIEU-DE-LAP-HOA-DON · VS-TIEU-DE-LAP-DU-PHONG | A8 · B4 |
| nút Thông tin quán… | BV-NHAN-GIO-MO-CUA · BV-TEN-THE-GIO | B1 · B2 |
| từ khoá | BV-TUKHOA-MOI · VS-TUKHOA-MAT-CU | B3a · B3b |
| Mã giảm giá ↔ tiêu đề | VS-MA-GIAM-GIA-LECH-TIEU-DE | B4 |
| `.nc-bang` sticky | BV-STICKY-KHUNG · VS-STICKY-BOTTOM | C1 · C4a |
| chỗ trượt `.nc-goc` | BV-CHO-TRUOT · VS-CHO-TRUOT-TUYET-DOI · BV-LE-AM-KHOI-CHA · BV-LOP-KHOI-CHA | C2b · C4a · C4e |
| khung cuộn riêng | VS-KHUNG-100VH · VS-KHUNG-HET-CUON | C2 · C4b |
| K5 đầu cột / cột tên dính | BV-DINH-DAU-COT · BV-DINH-TEN | C3 · C4c · C4d |
| nối vào bộ kiểm | BV-BO-KIEM | Z1 |
Kết quả: `python3 viec/GIAO-DIEN-6/dot_bien.py` → đối chứng xanh (40 đạt · 0 hỏng), **tổng 32 · BẮT 32 · SỐNG 0 · HỎNG 0 · LẠC 0**.
Đột biến CSS phần C4 chỉ BẮT khi máy có Chromium (máy mây này có).

## Phát hiện (ngoài Phạm vi — KHÔNG sửa)
1. `client/src/pages/CaiDat/AppKhachHang.jsx:3` (chú thích) và `:99` (chữ chủ quán đọc: "Quản lý › Ai được làm gì") còn tên cũ của tab — phiếu Cấm đụng file (việc DOI-QUA-TAT-1). Đề xuất: việc đó đổi thành "Cài đặt › Ai được làm gì"; bài thử `thu_GIAODIEN6` A5 có ngoại lệ ĐÚNG file này, xoá ngoại lệ khi sửa.
2. Tên nhóm trong trang Cài đặt vẫn là "Cài đặt quán" (menu.js) — hơi lặp với tiêu đề trang "Cài đặt". Giữ vì phiếu không nêu, 10 bài thử + nhãn quyền "Cài đặt quán" (QUYEN-RA-1) dùng chung chữ đó. Chủ quán muốn gọn hơn ("Quán"?) thì là việc riêng.
3. Nhiều chú thích trong code client còn ghi "Quản lý ›" (AmThanh.jsx:1, DinhMuc.jsx:3, CaiDatKho.jsx:4, Settings.jsx 87·842·849, NhatKyCaiDat/index.jsx:1, ThongBaoKhach/index.jsx:2, App.jsx:57, Layout.jsx:194, index.css:977, api.js:763, Reports.jsx:28, Refunds.jsx:45, menu.js:53·93·101) — chỉ là chú thích, không hiện ra; đổi dần khi chạm tới.
4. Chữ MÁY CHỦ phát ra màn còn tên cũ của tab (phiếu dặn không đụng máy chủ — ghi để làm việc riêng; bổ sung sau soát, grep `Quản lý ›|Giờ mở cửa` trong `server/`):
   - `server/utils/danhSachQuyen.js:26,37,39,40,41,44` — mô tả quyền hiện ở bảng "Ai được làm gì" (Settings.jsx vẽ `mo_ta`): "Quản lý › Gói nạp tiền / Thông báo / Sao lưu / Tài khoản nhân viên / Ai được làm gì / Nhật ký Cài đặt"; dòng 46 còn "Giờ mở cửa, …".
   - Lời lỗi trả ra màn: `server/kho/duong.js:453,478`, `server/kho/ghiNguyenLieu.js:133` ("Quản lý › Ai được làm gì").
   - Chú thích: `server/nang_cap/044_am_thanh.js:2`, `server/routes/am-thanh.js:2`, `server/utils/thongBao.js:31`.
   - Nhãn nhóm khoá `gio_hd_*` = "Giờ mở cửa": `server/utils/nhatKyCaiDat.js:31` (thu_NHATKYCAIDAT1 khoá).
   Đề xuất: một việc nhỏ đổi các chữ này sang "Cài đặt ›" + sửa bài thử khoá nếu có; bài `thu_GIAODIEN6` A5 chỉ quét `client/src`.
5. Bản mẫu `ban_mau_pos/` không chứa chữ "Quản lý" nói về tab (grep) → không sửa, đúng phiếu.

## Câu hỏi
(không có)

## Thử tay trên điện thoại (1–3 thao tác)
1. Điện thoại → nút "Thêm" → mục cuối đọc **"Cài đặt"**; mở một màn con (vd Mã giảm giá) → nút ← đọc "Cài đặt".
2. Cài đặt → "Thông tin quán & giờ mở cửa" → tiêu đề trang đúng chữ nút.
3. Cài đặt → App khách hàng → kéo CẢ TRANG xuống chỗ bảng "Gắn nhu cầu cho món" → hàng nhu cầu (Ngủ ngon · Đẹp da…) và cột tên món vẫn đứng yên; kéo trong bảng vẫn như cũ.
