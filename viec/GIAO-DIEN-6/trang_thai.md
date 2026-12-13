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
- Nền đặc (soát vòng 1 bắt): khung dính chồng lên khối phía sau (ThongBaoKhach…) nên PHẢI có `background: var(--trang)` — khung trong suốt thì chữ khối sau lộ xuyên qua phần khung bên phải bảng. Bản giả của bài thử ban đầu thiếu khối nội dung sau bảng nên bỏ sót; nay `#duoi` có chữ + ô nhập, ca C2c (tĩnh) + C4f (Chromium, `elementFromPoint` + màu nền) khoá, hai đột biến mới BV-NEN-KHUNG · VS-NEN-KHUNG-TRONG-SUOT.
- Hệ quả (nói thẳng): khi kéo cả trang qua bảng, khung dính đỉnh thêm đúng một khung-cao (~65% màn) rồi trôi đi; trong lúc đó khối phía dưới (Thông báo cho khách…) chui xuống dưới khung.
- K4 — grep `sticky` toàn `client/src` (đọc lượt này): `index.css` 1097–1110 `.nc-bang` (chính việc này) · `Kho/kho.css:54,63` `.kho-chan` (bottom, không nằm trong khung cuộn) · `kho.css:127` `.kho-bang-sua .kho-cot-ten` (cột tên bảng sửa hàng loạt; khung `.kho-bang-sua-khung` chỉ `overflow-x`, KHÔNG có tiêu đề dính → không cùng lỗi) · `ManKhach/manKhach.css:23` `.mk-dong-tong` (bottom, màn khách). **Không bảng nào khác có tiêu đề dính trong khung overflow → không có chỗ thứ hai cần vá.**

## Bảng "chỗ vá → đột biến" (viec/GIAO-DIEN-6/dot_bien.py — 34 đột biến, chạy được từng tên, có đối chứng)
| Chỗ vá | Đột biến (BV = bỏ vá · VS = vá sai) | Ca bắt |
|---|---|---|
| menu.js máy tính "Cài đặt" | BV-MENU-MAY-TINH · VS-MENU-DOI-DUONG | A1 (A7) |
| menu.js ngăn Thêm | BV-MENU-NGAN-THEM | A2 |
| QuanLy.jsx tiêu đề | BV-TIEU-DE-TRANG | A3 |
| 6 nút ← | BV-NUTLUI-SETTINGS · BV-NUTLUI-HOA-DON · BV-NUTLUI-MA-GIAM-GIA · BV-NUTLUI-THONG-BAO · BV-NUTLUI-DON-THU · BV-NUTLUI-NHAT-KY | A4 |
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
| nền đặc của khung dính (soát vòng 1) | BV-NEN-KHUNG · VS-NEN-KHUNG-TRONG-SUOT | C2c · C4f |
| nối vào bộ kiểm | BV-BO-KIEM | Z1 |
Kết quả: `python3 viec/GIAO-DIEN-6/dot_bien.py` → đối chứng xanh (41 đạt · 0 hỏng), **tổng 34 · BẮT 34 · SỐNG 0 · HỎNG 0 · LẠC 0**.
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

## Soát (`/ra-soat` — agent độc lập, chép nguyên ý báo cáo)
### Vòng 1 — KHÔNG ĐẠT (đã sửa ở commit `d16257f1`)
- Lỗi: khung dính `.nc-bang` trong suốt → chữ khối "Thông báo cho khách" phía sau lộ xuyên qua phần khung bên phải bảng; bài thử giả thiếu khối nội dung sau bảng nên bỏ sót (K3). Hồ sơ lệch số liệu (K1: "2 lệch / 25 cặp / 11 bài" so với thực 3 / 22 / 10).
- Đã vá: `background: var(--trang)` cho `.nc-bang`; ca C2c (tĩnh) + C4f (Chromium) + 2 đột biến (BV-NEN-KHUNG · VS-NEN-KHUNG-TRONG-SUOT); `#duoi` của bài thử có chữ + ô nhập; sửa số liệu hồ sơ; build lại `client/dist`.
### Vòng 2 — KHÔNG ĐẠT (nhẹ: chỉ còn số liệu hồ sơ; code, dist và bài thử đạt) → vòng sửa 2 = commit này
- Vòng 1 đã được vá thật; soát không tìm ra lỗi chức năng mới. Build thử `vite build` ra thư mục nháp cho đúng tên `index-DXKOPWQU.css` / `index-DtqfCpwk.js` như `client/dist/index.html:37-38`.
- LỖI 1 (K1) — `trang_thai.md` còn ghi "32 đột biến · BẮT 32" và "đối chứng 40 đạt", thiếu BV-NEN-KHUNG · VS-NEN-KHUNG-TRONG-SUOT và cách vá nền đặc. **Đã sửa**: bảng ghi 34 đột biến, đối chứng 41, dòng "Nền đặc" ở mục C. Chạy lại `python3 viec/GIAO-DIEN-6/dot_bien.py` → tổng 34 · BẮT 34 · SỐNG 0 · HỎNG 0 · LẠC 0.
- LỖI 2 (K1) — `ke_hoach.md` ghi "25 cặp" (thực 22 ca B4) và tên đột biến bản nháp. **Đã sửa**: "22 cặp" + trỏ sang bảng thật ở `trang_thai.md`.
- Nghiệm thu 16/18 theo soát; hai mục thiếu nay đã ghi: (i) ảnh chụp thật — đã chụp Playwright với `index.css` thật ở 390 · 820 · 1440 (hàng tiêu đề đứng yên, khung có nền đặc); ảnh để ở thư mục nháp của máy mây, KHÔNG nằm trong kho; (ii) kết quả `npm test` / `--day-du` / cổng — ghi ở mục "Kết quả kiểm" bên dưới.
- Nghi ngờ (không phải lỗi, ghi để chủ quán biết): C4a/C4f chỉ BẮT khi máy có Chromium (thiếu thì in CHƯA KIỂM, thoát 0 — đã khai ở `dot_bien.py`); C2c tĩnh vẫn xanh nếu có thêm dòng `background` trong suốt đặt SAU — Chromium C4f bắt trường hợp đó; `.nc-bang` dùng `--nc-dinh` khai ở `.nc-goc` nên dùng ngoài `.nc-goc` sẽ mất trần cao (BV-LOP-KHOI-CHA bắt, hôm nay chỉ `NhuCau.jsx` dùng); khung dính chiếm ~65% màn trong khoảng một khung-cao khi kéo trang (đã ghi ở "Hệ quả"); `thu_BH2` F4 nới (bỏ chữ "Cài đặt" khỏi regex cấm — vì nay là tên tab thật; F1/F3/F5 khoá tên + đường dẫn).
- Chưa soát được: toàn bộ `npm test`/`--day-du` bởi agent (chạy ở phiên chính); Safari/điện thoại thật; React thật của `NhuCau.jsx` (bài thử dựng DOM giả cùng tên lớp); `cong.yml` có cài Chromium hay không.
- Còn lại chỉ lỗi NHẸ (hồ sơ) và đã sửa trong vòng sửa 2; không đụng tiền / điểm / ví / bảo mật / ngoài Phạm vi.

Chưa chạy soát vòng 3: lỗi vòng 2 chỉ là số liệu hồ sơ, đã sửa và đối chiếu lại bằng lệnh (dot_bien 34/34, SỐ CA khớp). Chat soát có thể soát lại nếu muốn.

## Kết quả kiểm (trên `fc474384`)
- `node kiem_tra_truoc_khi_giao.js --day-du` chạy riêng: **ĐẾM PASS 228 · FAIL 0 · CẢNH BÁO 2** (hai lần, trên `d16257f1` và `fc474384`). Nội dung 2 CẢNH BÁO: chưa đọc (đầu ra chỉ giữ phần cuối) — chưa xác định có phải cảnh báo cũ từ trước việc này không.
- `python3 viec/GIAO-DIEN-6/dot_bien.py` → đối chứng 41 đạt · 0 hỏng; tổng 34 · BẮT 34 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `node cong_cu/thu_GIAODIEN6.js` → 41 đạt · 0 hỏng (Chromium C4a–C4f xanh ở 390/820/1440). Chín bài cũ đổi chữ + `thu_BH2` đủ SỐ CA như `bang_chung_do.txt`.
- Cổng `node tu_chay/cong.js chay . 16d3fb68^ HEAD viec/GIAO-DIEN-6` (chạy hai lần, cùng kết quả), nguyên dòng:
  - `· CẢNH BÁO A16: cong_cu/thu_BH2.js chạy trên gốc in 99 ca ≠ 100 ca ở head — bài dừng sớm trên gốc thì bỏ qua; …` (bài cũ đổi chữ đỏ sớm trên gốc, đúng ý; SỐ CA 100 ở head khớp `bang_chung_do.txt`)
  - `✗ [A13] node kiem_tra_truoc_khi_giao.js --day-du đỏ:` — **đầu ra rỗng, KHÔNG phải một phép đỏ**. Nguyên nhân do đo: `cong.js:322` cho mỗi lệnh tối đa 900000 ms (15 phút); `--day-du` chạy riêng trên máy mây này mất 16 phút 15 giây (mốc giờ file đầu ra 11:18:46 → 11:35:01) rồi thoát mã 0 với PASS 228 · FAIL 0. Lệnh đầu `npm test` của A13 qua. Các phép A7 · A11 · A12 · A16–A20 không báo lỗi. Không sửa cổng (K8, và `tu_chay/` ngoài Phạm vi). Cần chủ quán xem: nếu máy cổng thật (GitHub) chạy dưới 15 phút thì cổng xanh; còn máy mây này chậm hơn ngưỡng.

## Báo cáo
VIỆC:        GIAO-DIEN-6 — đổi tab "Quản lý" → "Cài đặt", nút "Thông tin quán & giờ mở cửa", bảng nhu cầu đứng yên khi kéo trang
ĐÃ SỬA:      `client/src/pages/QuanLy/menu.js:16,32,76` (tab + nút + từ khoá) · `QuanLy/QuanLy.jsx:31` (tiêu đề) · 6 nút ← `<NutLui den="/quan-ly" ten="Cài đặt">` (`Settings.jsx`, `InvoiceSettings.jsx`, `DiscountCodes.jsx`, `ThongBaoKhach/index.jsx`, `DonThu.jsx`, `NhatKyCaiDat/index.jsx`) · `Settings.jsx` (`TEN_THE.gioHoatDong`, tiêu đề dự phòng) · tiêu đề lệch nút: `DiscountCodes.jsx` "Mã giảm giá", `InvoiceSettings.jsx` "In bill & tem" · 2 câu chỉ đường (`Kho/CaiDatKho.jsx:71`, `CaiDat/ThongBaoKhach.jsx:93`) · `CaiDat/NhuCau.jsx` lớp `nc-goc` · `index.css` (`.nc-goc`, `.nc-goc::after`, `.nc-bang` sticky + nền đặc) · `client/dist/` build lại · 9 bài cũ đổi chữ · `kiem_tra_truoc_khi_giao.js` thêm một dòng nối bài mới
BÀI THỬ:     `cong_cu/thu_GIAODIEN6.js` (mới, SỐ CA 41) chạy trên cây gốc `16d3fb6` → ĐỎ (24 đạt · 17 hỏng: A1–A5, A8, B1–B4, C1, C2b, C2c, Z1, C4a, C4f); sau khi vá → XANH 41 · 0 hỏng. 9 bài cũ đổi chữ: bản mới đỏ trên gốc, bản gốc đỏ trên code mới (bài sửa thường). 34 đột biến → BẮT 34
ĐÃ RÀ K4:    `grep sticky` trong `client/src` → 4 chỗ, chỉ `.nc-bang` cùng khuôn; `grep "Quản lý ›|Quản lý"` → còn lại là tên vai trò, chú thích, `AppKhachHang.jsx` (file Cấm, ghi Phát hiện 1) và chữ máy chủ (Phát hiện 4, phiếu cấm đụng máy chủ); 22 cặp nút ↔ tiêu đề: 3 lệch đã sửa, 19 khớp
CHƯA KIỂM:   (1) Cổng `cong.js chay` đỏ A13 do QUÁ GIỜ 15 phút của `--day-du` trên máy mây (chạy riêng thì xanh) — chưa có lần cổng xanh trọn vẹn. (2) 2 CẢNH BÁO của `--day-du` chưa đọc nội dung. (3) Safari / điện thoại thật; bài thử dựng DOM giả cùng tên lớp CSS, không chạy React thật của `NhuCau.jsx`. (4) C4a/C4f chỉ chạy khi có Chromium; `cong.yml` có cài Chromium hay không chưa biết. (5) Chưa chạy soát vòng 3. (6) Ảnh chụp 390/820/1440 chỉ để ở thư mục nháp máy mây, không có trong kho. (7) Chữ máy chủ còn tên cũ (Phát hiện 4) chưa sửa — ngoài Phạm vi
GIT:         `fc474384` soát vòng 2 · `d16257f1` soát vòng 1 (nhánh `viec/GIAO-DIEN-6`, đã push)
BÀI HỌC:     KHOÁ 2 (C2c + C4f nền đặc, đã làm) · NGUYÊN TẮC 4 (đề xuất, ngoài Phạm vi) · BỎ 3 — chi tiết bên dưới

## Bài học
KHOÁ
1. Khung dính chồng khối sau phải có nền đặc — ĐÃ LÀM: ca C2c (tĩnh) + C4f (Chromium `elementFromPoint` + màu nền) + đột biến BV-NEN-KHUNG · VS-NEN-KHUNG-TRONG-SUOT; đỏ trước trên bản trong suốt (bằng chứng ở `bang_chung_do.txt`).
2. Bài thử bố cục dựng cả khối nằm SAU phần tử sticky (`#duoi` có chữ + ô nhập) — ĐÃ LÀM trong `thu_GIAODIEN6.js`.
NGUYÊN TẮC (đề xuất cho `KHUON_LOI.md` — ngoài Phạm vi, máy không tự sửa)
1. K3: bài đo bố cục bằng HTML giả phải dựng cả phần nằm sau phần tử sticky / fixed và kiểm nền + `elementFromPoint`; nếu không, "xanh" là xanh oan (vòng 1 soát bắt). Kèm: ca nền đặc nên có thêm phần tĩnh bắt dòng `background` trong suốt đặt sau, để không phụ thuộc Chromium.
2. K4: đổi tên một tab / nút → grep CẢ `server/` tìm chữ phát ra màn (mô tả quyền, lời lỗi, nhãn nhật ký) — việc này sót 10 chỗ ở máy chủ vì phiếu cấm đụng.
3. K1: sau mỗi vòng sửa, grep mọi con số cũ ("32", "40", "25 cặp") trong `ke_hoach.md` VÀ `trang_thai.md`, cập nhật bảng "chỗ vá → đột biến" cùng lúc với đột biến mới (vòng 1 và 2 đều sót).
4. K4/K7: sticky chỉ trượt trong ô NỘI DUNG của khối cha; lề / đệm không tạo chỗ trượt; khung là con cuối thì sticky vô hiệu — đo bằng Chromium trước khi tin CSS. Và: cổng A13 chạy `--day-du` có trần 15 phút (`cong.js:322`) mà máy mây mất 16 phút 15 giây → đề xuất chủ quán xem lại trần hoặc tốc độ máy (không nới trần để cổng xanh — K8).
BỎ
1. Chèn chú thích giữa mốc `/* NHU-CAU-BANG-1:` và khối CSS làm `thu_NHUCAUBANG1` M1 đỏ — sửa ngay (đặt chú thích riêng), chỉ một lần.
2. Kho nông làm `thu_BH2` G1 đỏ (`bad revision`) — `git fetch --unshallow` giải quyết, lỗi môi trường.
3. Người gác chặn lệnh ghép / `sleep` / vòng `until` / `git checkout <sha> -- file` — đã làm theo hướng dẫn, không lỗi mã.

Chat POS bàn 51 (13.12, sau báo cáo của máy): gộp `origin/main` (#229 DOI-QUA-TAT-1, #230 KHACH-LOI-1, #231 DIA-CHI-HN-1) vào nhánh — chỉ trùng `client/dist`, đã xoá và `npm run build` lại (commit `1779b36`); ghi đủ 6 tên `BV-NUTLUI-*` cho cổng A17. Máy chat không cài được gói gốc (mạng chặn `cdn.sheetjs.com`) nên `npm test` / `--day-du` đầy đủ sau khi gộp giao cho cổng `cong-chay` trên GitHub.

HEAD ĐÃ KIỂM: 1779b36
