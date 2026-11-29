# GIAO-DIEN-4b — kế hoạch

Việc thường (giao diện): không chờ duyệt. Chỉ sửa trong Phạm vi. Mọi số dòng đọc lượt này (29.11, HEAD 3bf5df5).

## Đã đọc (file:dòng)
- `Kho/index.jsx:99` h1 emoji; `:105–113` hàng `.kho-tab`; `Kho/kho.css:3–4` `.kho-tab` viền `#cbd5e1` + `.on` `#0f766e`; còn `#0f766e` ở `.kho-chon` (:~35), `.kho-lien-ket`, `.kho-da-chon` (viền + nền `#f0fdfa`) — cùng bảng xanh ngọc, đổi hết sang biến chung.
- `index.css:40–52` biến `--do --do-dam --vang --dat --dat-nhat --kem --giay --vien --chu --phu`; `:177` `.card-title` Playfair đỏ đậm; `:165` `.tieu-de-o`.
- `Layout.jsx:142` và `:199` vai trò viết hai lần bằng toán tử ba ngôi tiếng Anh.
- `banHang.css:21` `.bh-hang-tren { flex-wrap: wrap }` là hàng nhóm món thật (BanHangMoi.jsx:356, chip `.bh-tab`). Phiếu ghi `.bh-chip-hang` (banHang.css:94) — đó là chip ghi chú / voucher / màn kết thúc trong cửa sổ nhỏ (BanHangMoi.jsx:496, ChipVoucher.jsx:7, KhungChonMon.jsx:71, ManKetThuc.jsx:52,65) → KHÔNG đổi, ghi Phát hiện.
- Emoji (regex của `thu_GIAODIEN4` + `⏳`-kiểu escape): Orders 28 dòng, Reports 17, DonApp 3, DoiSoat 7, ViKhach 4, SoSach 3, Kho/* 25 dòng (6 dòng của XemPhieu: 2 dòng chú thích, 2 ô ☐ nằm trong khối IN, 2 ✓ trên màn).
- Bài thử cũ canh các file này: sẽ chạy cả bộ `npm test` sau khi sửa và xử lý bài đỏ theo LUAT §6.7–6.8 (C2).

## Phương án
| Phần | A (chọn) | B | Lý do |
|---|---|---|---|
| Kho CSS | đổi màu / viền trong `kho.css` sang biến chung (~35 dòng đổi tại chỗ) | file CSS thứ hai | một file; không thêm lớp mới ngoài nhãn tồn / vạch |
| Vạch tồn (A3) | CSS thuần: `.kho-the.kho-vang` / `.kho-am` có vạch 4 px đáy vàng → đỏ (`box-shadow inset`) — dùng đúng lớp trạng thái ĐÃ có ở `TonKho.jsx:62` | vạch % theo tồn / ngưỡng | B cần chọn "đầy = bao nhiêu" = quyết định nghiệp vụ → không tự quyết; ghi Phát hiện |
| Vòng tiến độ ở Việc hôm nay | không làm (phiếu chỉ nêu "vòng tiến độ" trong mẫu, nghiệm thu A3 yêu cầu thẻ / nhãn / vạch / tiêu đề) | SVG vòng | ít dòng; ghi Phát hiện |
| Vai trò (B1) | MỘT bảng `TEN_VAI_TRO` + hàm `tenVaiTro(ma)` (`hasOwnProperty`) ở `Layout.jsx`, một chỗ gọi trong khối `NoiDungMenu` dùng chung | file `utils/` | Phạm vi chỉ có Layout.jsx; vai trò lạ → mã nguyên |
| Chip nhóm (B2) | trong `@media (max-width: 768px)` thêm `.bh-hang-tren { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none }` + `.bh-hang-tren .bh-tab { flex: none; white-space: nowrap }` + ẩn thanh cuộn WebKit | đổi JSX | CSS thuần; lớp đúng là `.bh-hang-tren` (xem Đã đọc) |
| ✓ / ✕ (C1) | MỘT cách: icon lucide `Check` / `X` cỡ `1em` + lớp `.ic` (căn dọc) thêm vào `index.css` (~2 dòng); chữ trên nút GIỮ NGUYÊN (Cấm đổi chữ nút) | thay bằng chữ | chữ trên nút không được đổi → chỉ icon giữ được nguyên chữ |
| Emoji tiêu đề / nút | icon lucide nhỏ `.ic` đứng trước chữ; chỗ trong câu / placeholder / `<option>` / `confirm()` / bảng chữ → bỏ emoji, giữ chữ | component mới | phiếu cấm component ngoài TieuDeMan |
| Chấm màu DoiSoat | bỏ 🔴🟡🟢; màu đã có sẵn ở bộ ba `NHOM[2]` và `<b style color>` (dòng 112); `KET` đổi thành `[chữ, màu]` để mất chấm không mất tín hiệu | giữ chấm bằng `●` | `●` vẫn là ký hiệu; màu chữ đủ |
| Khối IN của Kho | `☐` ở `XemPhieu.jsx:73,175` và chữ in KHÔNG đổi (A4); ghi Phát hiện | | tờ in không đổi |

Ước lượng: CSS ~+25/−15 (kho.css, banHang.css, index.css); JSX ~+90/−85 (Layout 8, Kho 25, Orders 28, Reports 17, DonApp 3, DoiSoat 7, ViKhach 4, SoSach 3); thử ~+170. Trong ngân sách ~300 + ~150 (thử vượt nhẹ vì phải có ca ĐỎ cho từng vế).

## Ca thử ↔ mục nghiệm thu (`cong_cu/thu_GIAODIEN4b.js`, đọc file; bộ đọc CSS chép từ thu_GIAODIEN4)
| Mục | Ca |
|---|---|
| A1 | Kho/index.jsx dùng `<TieuDeMan` + import `Package`/`Warehouse`, không còn "📦" |
| A2 | `.kho-tab` nền `var(--giay)`, viền `var(--vien)`; `.kho-tab.on` nền `var(--do)`; KHÔNG `#0f766e` ở bất cứ chỗ nào trong kho.css; ≤ 768 px không `flex-wrap` (một hàng), ≥ 769 px `flex-wrap: wrap` (giữ GIAO-DIEN-3) |
| A3 | `.kho-the`, `.kho-canh`, `.kho-da-chon`… nền `var(--giay)` / viền `var(--vien)`; bo 16px; `.kho-nhan-ton.duoi_nguong` vàng nhạt, `.het` đỏ; vạch tồn vàng / đỏ; mã màu không lạc (chỉ biến hoặc mã đã có ở bảng) |
| A4 | không emoji (code, không tính chú thích) trong mọi `Kho/*.jsx|js` trừ hai ô ☐ in ở XemPhieu; ca ĐỎ: file giả có emoji |
| B1 | `TEN_VAI_TRO` một chỗ; `tenVaiTro` dựng thật bằng esbuild: owner/manager/staff → Chủ quán/Quản lý/Nhân viên; vai trò lạ ('khach') → 'khach'; `Owner`/`Manager`/`Staff` không còn trong Layout.jsx; hai chỗ gọi |
| B2 | `.bh-hang-tren` nowrap + `overflow-x:auto` CHỈ trong `@media (max-width: 768px)`; ngoài @media vẫn `wrap`; `.bh-chip-hang` không đổi (ca ĐỎ: đặt nowrap ngoài @media / sửa nhầm `.bh-chip-hang`) |
| C1 | không emoji ở 6 file C; `Check` / `X` import từ lucide ở file dùng nó; chữ trên nút giữ nguyên (so danh sách chữ nút cũ: "Xác nhận thanh toán nợ", "Xác nhận đã thanh toán", "Xóa lọc", "Huỷ đơn", "Nhận đủ tất cả", "Đúng chuẩn"…) |
| C2 | bài cũ nào đỏ vì chữ có emoji → sửa (ghi SỐ CA) |
| D2 | thu_GIAODIEN3, thu_GIAODIEN4 xanh; `ban_mau_pos/chay_thu.sh` 186/0 |

Luồng hợp lệ phải KHÔNG bị chặn (K5): máy tính ≥ 769 px thấy đủ tab Kho (xuống dòng); vai trò lạ vẫn hiện mã (không rỗng); chip nhóm ở máy tính vẫn xuống dòng; ca "Đã TT / Chưa TT / Nợ / Đã hủy" lọc vẫn đúng (chỉ đổi cách vẽ nhãn, `key` và `count` không đổi).

## Đường song song (K4)
- Bộ test bắt emoji: thêm cả dạng escape `\uXXXX` / `\u{…}` (Orders.jsx:359 có `'⏳'` — regex thường không thấy) và các điểm mã ⏳ ⌚ (U+23xx).
- `grep` tất cả `✓ ✕ ✗ ☐ ⚠` trong 6 file C + Kho/*: xử lý hết, trừ 2 ô ☐ của khối in.
- Màu `#0f766e` / `#f0fdfa` còn ở: `.kho-chon`, `.kho-lien-ket`, `.kho-da-chon` → đổi cùng một lượt.
- `.kho-tab` còn dùng ở `TonKho.jsx` (nhóm) và `ViecHomNay.jsx` (gợi ý việc) — đổi lớp là đổi cả hai; kiểm không vỡ.
- Bảng vai trò: `grep -rn "'Owner'" client/src` để rà chỗ tiếng Anh khác (ngoài Phạm vi → Phát hiện).

## Đột biến (viec/GIAO-DIEN-4b/dot_bien.py)
Xem `dot_bien.py` (74 đột biến: BV-/VS- cho từng chỗ vá của A1–E; ngoài danh sách ban đầu có thêm nhóm E: viewport, safe-area 4 cạnh, menu kéo ra dùng chung khối, tờ in phiếu kho). Bảng "chỗ vá → đột biến" đầy đủ ở `trang_thai.md`.


## Bổ sung E (chat, 29.11 11:35 — commit 3a731766) — kế hoạch
- E1: `viewport-fit=cover` + `theme-color #FEF7ED` ở client/index.html (chỉ thẻ meta); `body { padding-top/left/right: env(safe-area-inset-*) }` ở MỌI bề rộng (env = 0 trên máy tính / Android); `.sidebar` fixed lùi theo (top / left / height); `.bh`, `.app-layout`, `.login-container` trừ phần chừa; `.thong-bao-khung` cộng phần chừa. Không `user-scalable=no`.
- E2: tách `NoiDungMenu` (logo + khẩu hiệu · mục · người dùng + Đăng xuất) trong Layout.jsx dùng cho thanh bên VÀ menu kéo ra; `.sidebar, .mobile-menu` chung khối CSS (nền sơn mài, mây, `.nav-item`, `.sidebar-thoat`); xoá CSS menu trắng cũ; nút đóng `.mobile-menu-dong`. Ít dòng hơn chép khối thứ hai.
- E3: ca E1a–E2h + E1c2/E1c3/E1d2 trong thu_GIAODIEN4b; thử tay (4)(5) và CHƯA KIỂM iPhone thật ghi ở trang_thai.md.
