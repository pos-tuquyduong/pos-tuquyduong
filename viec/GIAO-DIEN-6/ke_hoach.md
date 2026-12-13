# GIAO-DIEN-6 — kế hoạch

Đã đọc (lượt này): `QuanLy/menu.js` 16 · 32 · 76 · 56–87, `QuanLy/QuanLy.jsx` 31, `Settings.jsx` 40 · 87–93 · 840, `NutLui.jsx`,
`index.css` 1094–1116 (`.nc-bang`), `NhuCau.jsx` 111–112 · 194, `Kho/kho.css` 123–127; `grep 'den="/quan-ly"'` = 6 file thật + 1 dòng chú thích.
Cuộn trang nằm ở CỬA SỔ (`.main-content`, `.page-content`, `.card` đều không có `overflow` — index.css 170 · 192 · 195), nên `position: sticky` của
`thead th` chỉ ăn theo KHUNG `.nc-bang` (overflow: auto) → kéo cả trang thì tiêu đề trôi.

## A. Tab "Quản lý" → "Cài đặt"
- Phương án A (chọn): đổi chữ tại chỗ — menu.js 2 dòng (máy tính + ngăn Thêm), `QuanLy.jsx` tiêu đề, 6 chỗ `<NutLui den="/quan-ly" ten="Quản lý">`, và các câu chỉ đường
  "Quản lý › …" nói về TAB (CaiDatKho.jsx:71, ThongBaoKhach.jsx:93). ~14 dòng, 9 file, rủi ro thấp.
- Phương án B: gom chữ vào một hằng `TEN_TAB_CAI_DAT` dùng chung. Hơn ~10 dòng, thêm import ở 9 file, không có việc thứ hai dùng → bỏ (luật 7 tiêu chí: đơn giản).
- GIỮ (K5, mỗi cái một ca "phải KHÔNG đổi"): `/quan-ly`, `TEN_VAI_TRO.manager` (Layout.jsx:47), `TEN_VAI.manager` (Settings.jsx:40), `GIAO_*` của Kho/ViecHomNay, card "Quản lý nhân viên",
  "Quản lý giá bán", "Quản lý kho" (động từ / tên màn khác, không phải tab).
- Chữ lặp "Cài đặt › Cài đặt…": `TEN_THE[tab] || 'Cài đặt'` (Settings.jsx:840) → `'Chưa có mục nào'` (chỉ hiện khi tài khoản không có thẻ nào); `Cài đặt Hóa đơn` → `In bill & tem`
  (trùng tên nút ở menu — xem B). Tên nhóm "Cài đặt quán" GIỮ: phiếu không nêu, 10 bài thử + nhãn quyền "Cài đặt quán" (QUYEN-RA-1) dùng chung chữ đó → ghi Phát hiện, không mở rộng.
- Không sửa `AppKhachHang.jsx` (Cấm): có câu "Quản lý › Ai được làm gì" ở dòng 3 (chú thích) + 99 (chữ hiện cho chủ quán) → ghi Phát hiện.

## B. Nút "Thông tin quán & giờ mở cửa" + rà nút ↔ tiêu đề
- menu.js:76 `ten` + `tuKhoa` (thêm `thong tin quan`, `ten quan`, `ho kinh doanh`; GIỮ `gio hoat dong`, `dong cua`, và nhờ tên nút chứa "giờ mở cửa" nên `gio mo cua` vẫn khớp — K5, AM-THANH-1 G23).
  Settings.jsx `TEN_THE.gioHoatDong` cùng chữ.
- Rà 22 nút (bảng trong trang_thai.md): lệch chữ có 3: "Giờ mở cửa" (nút ↔ "Thông tin quán · Giờ mở cửa"), "Mã giảm giá" ↔ tiêu đề "Mã chiết khấu" (DiscountCodes.jsx:272), "In bill & tem" ↔ "Cài đặt Hóa đơn" (InvoiceSettings.jsx:758) → đổi TIÊU ĐỀ theo tên nút
  (nút là chữ chủ quán đã chốt ở menu). Còn lại khớp. Bài thử khoá cả 25 cặp bằng phép so sinh từ `luoiQuanLy` (không danh sách thứ hai).

## C. Bảng "Gắn nhu cầu cho món" đứng yên tiêu đề khi kéo cả trang
- Phương án A (chọn, SỬA SAU SOÁT + ĐO CHROMIUM): `position: sticky` đặt lên CHÍNH khung `.nc-bang` (giữ `overflow: auto; max-height: 65vh`) — kéo cả trang thì khung dính đỉnh màn hình, đầu cột + cột tên món còn nguyên bên trong. BẢN ĐẦU (chỉ thêm `position: sticky; top: 0`) KHÔNG ăn: sticky chỉ trượt trong ô NỘI DUNG của khối cha, mà khung là con CUỐI của khối cha (agent soát chỉ ra, Chromium đo xác nhận: đầu cột trôi −326 px). Thử thêm lề dưới cho khung rồi đệm dưới cho khối cha — cũng không ăn (đo). Ăn được: khối cha `.nc-goc` (NhuCau.jsx thêm một lớp) có phần tử con `::after` cao bằng khung (chỗ trượt) + lề dưới ÂM cùng cỡ (không để trống). ~4 dòng CSS + 1 lớp JSX, không JS; khung dính thêm một khung-cao khi kéo qua rồi trôi đi. `top: env(safe-area-inset-top)` (iPhone: dải nền cố định che vùng đó — index.css 84).
- Phương án B: bỏ khung cuộn dọc, để thead dính theo cửa sổ + cột trái dính. Không làm được: `overflow-x: auto` ép `overflow-y: auto` (CSS), nên thead lại dính theo khung. Muốn thì phải JS đo cuộn → nhiều dòng, dễ vỡ → bỏ.
- Phương án C: khung cao bằng cả màn hình (100dvh). Bài NHUCAUBANG1 C1b đã khoá "≤ 70% màn" (chủ quán duyệt) và khung to cướp cuộn trang → bỏ.
- K4: `grep sticky` toàn client/src = `.nc-bang` (thead/cột), `kho.css:54·63 .kho-chan` (bottom, không khung cuộn), `kho.css:127` (cột tên, bảng sửa hàng loạt — khung chỉ cuộn NGANG, không có tiêu đề dính → không cùng lỗi), `manKhach.css:23` (bottom). → Không bảng nào khác cùng lỗi; liệt kê trong báo cáo.

## Ca thử ↔ Nghiệm thu (bài mới `cong_cu/thu_GIAODIEN6.js`; bài cũ chỉ đổi đúng chữ cũ)
| Mục | Ca |
|---|---|
| A menu | A1 menu máy tính mục cuối = "Cài đặt" → `/quan-ly`, không còn "Quản lý" · A2 ngăn Thêm cùng · A3 `QuanLy.jsx` tiêu đề "Cài đặt" · A4 MỌI `<NutLui den="/quan-ly">` = "Cài đặt" (quét cả cây, 0 chỗ "Quản lý") · A5 câu chỉ đường "Quản lý ›" của tab = 0 (ngoại trừ AppKhachHang.jsx — Cấm, ghi rõ) |
| A K5 | A6 vai trò "Quản lý" nguyên (Layout, Settings, ViecHomNay) · A7 đường `/quan-ly` còn ở menu + App.jsx · A8 không lặp: tiêu đề màn con không bắt đầu bằng "Cài đặt" |
| B | B1 nút = "Thông tin quán & giờ mở cửa" · B2 `TEN_THE.gioHoatDong` cùng chữ · B3 tìm `ho kinh doanh` / `ten quan` / `thong tin quan` ra đúng nút; `gio mo cua` · `dong cua` vẫn ra (K5) · B4 mọi nút ↔ tiêu đề trang nó mở (22 cặp, sinh từ `luoiQuanLy`) |
| C | C1 (Chromium thật, 390 · 820 · 1440, CSS THẬT trong khung `.app-layout > .main-content > .page-content > .card`): kéo cả cửa sổ xuống 700 px → đầu cột + ô góc + (cuộn ngang) cột tên còn trong màn hình; C2 kéo trong khung vẫn như cũ (C1c của NHUCAUBANG1) · C2 / C2b / C3 (tĩnh, có / không Chromium cùng số ca): `.nc-bang` sticky top 0 + vẫn khung ≤ 70vh + có chỗ trượt (`.nc-goc::after`, lề âm) + đầu cột / cột tên vẫn dính trong khung; C4a–e (Chromium): kéo cả trang → đầu cột còn thấy; không để trống; cuộn trong khung như cũ |
| Chung | Z1 `kiem_tra_truoc_khi_giao.js` gọi bài mới · build + `--day-du` |
Đột biến (`dot_bien.py`): BV-MENU-TEN · BV-MENU-DT · BV-TIEU-DE-QUANLY · BV-NUTLUI-<từng file> · BV-NHAN-GIO-MO-CUA · BV-TUKHOA-HO-KD · BV-TEN-THE · VS-DOI-TEN-VAI-TRO (đổi nhầm vai trò — phải BẮT) · VS-TIEU-DE-LAP · BV-STICKY-KHUNG · VS-STICKY-BOTTOM · VS-KHUNG-100VH. Mỗi cái chạy được từng tên, có đối chứng.
Bài cũ phải đổi chữ (số chính xác sau khi chạy — xem bang_chung_do.txt): GIAODIEN1, BH2, GIAODIEN2, GIAODIEN5, GONMENU1, GONMENU2, DONGOP1, DTLUI1, AMTHANH1 (9 bài; KHOGON2 / QUANTT1 thử rồi KHÔNG cần đổi). Đều là bài SỬA thường (bản gốc chạy trên code mới ĐỎ — luật 6.8/6.9), mỗi bài một dòng `SỐ CA`.

## Không làm / ngoài phạm vi
Không đụng máy chủ, bản mẫu, `AppKhachHang.jsx`, tên nhóm "Cài đặt quán", `TIEN_DO_*.json`.
Thử tay (1–3 thao tác): (1) điện thoại → "Thêm" → mục cuối đọc "Cài đặt"; mở một màn con thấy "← Cài đặt"; (2) Cài đặt → "Thông tin quán & giờ mở cửa" → tiêu đề trùng chữ nút; (3) Cài đặt › App khách hàng → kéo cả trang xuống chỗ bảng nhu cầu → hàng tiêu đề + cột tên món còn nguyên.
