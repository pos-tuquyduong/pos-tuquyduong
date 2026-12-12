# HIEN-THI-1 — kế hoạch

Việc thường (giao diện) → chạy thẳng, không chờ duyệt. Ghi lại SAU khi đo (bước đo bằng Playwright đi trước, theo phiếu "đo trước khi kết luận").

## Đo trước khi sửa (K1) — giả thuyết của phiếu ĐÚNG MỘT PHẦN
- Đo trên máy chủ thật + kho tạm (gia_lap), `client/dist` của gốc 801454d, Chromium 390×844 giả lập safe-area 47 / 34:
  có dải trạm in → đáy `.bh-thanh-gio` 776 > vạch 721 (đỉnh nút tròn), trang cuộn thừa đúng 56 px = chiều cao dải. 0 dải → đáy 720 ≤ 721 (đúng).
- Nguyên nhân (đọc code): `client/src/pages/BanHang/banHang.css` (dòng `.bh { height: calc(100dvh - var(--chua-duoi) - env(top) - env(bottom)) }`
  trong @media điện thoại) không trừ các dải ở `.khu-dai` / `DaiViec` của `Layout.jsx` (nằm TRÊN `.bh` trong `.main-content`).
- Phiếu đoán cả dải "Đang bán không kiểm kho" làm tụt — SAI: dải đó nằm TRONG `.bh-cot-mon` (`BanHangMoi.jsx`, `<DaiBanKhongKiem />` đầu `cotMon`),
  nên chỉ chiếm chỗ của lưới món, không đẩy `.bh`. Đo xác nhận: 1 dải và 2 dải cùng lệch 56 px.
- Đo thêm thấy lỗi thứ hai cùng khuôn "đáy bị che": khung chọn món (tấm trượt từ đáy, `.bh-khung` không `.bh-noi`) — nút cuối "Xoá khỏi giỏ"
  đáy 828 > 810 (màn − safe-area dưới) ở 390×844: nằm trong vùng vạch Home iPhone.

## Phần 1 — `.bh` cao đúng phần còn lại
- **A (chọn):** bố cục co giãn, đúng cách phiếu ưu tiên. Trong @media điện thoại của `banHang.css`:
  `.o-ban-hang .main-content { display:flex; flex-direction:column; height: calc(100vh − env(top)); height: calc(100dvh − env(top)) }` +
  `.bh { flex:1; min-height:0; height:auto }`. 1 file nguồn, ~5 dòng (thay 2 dòng cũ). Lớp `o-ban-hang` đã có sẵn ở `Layout.jsx` (chỉ màn Bán hàng)
  → các màn khác (cuộn cả trang) KHÔNG đổi. Chỗ chừa thanh đáy vẫn MỘT: `padding-bottom` của `.main-content` (index.css, `--chua-duoi`).
  Rủi ro: margin không gộp trong flex (chỉ ở màn Bán hàng, các con là `.khu-dai`, `.dai-viec`, `.bh` — đo ảnh trước / sau); Safari < 15.4 không hiểu
  dvh → dòng dự phòng 100vh.
- **B:** giữ phép trừ, cộng thêm biến `--cao-dai` (Layout đã đo chiều cao `.khu-dai`, TB-XEP-1) vào phép trừ của `.bh`. 1 file, ~1 dòng — ít dòng hơn
  nhưng KHÔNG đạt nghiệm thu: `DaiViec` nằm ngoài `.khu-dai` (Layout.jsx chú thích VIEC-DUYET-1 A7) nên dải "Cần duyệt" vẫn làm tụt; mọi dải thêm sau lại
  phải nhớ cộng — đúng thứ phiếu muốn bỏ ("để mọi dải thêm sau này không làm hỏng lại").
- Không đổi: `.main-content` các màn khác; luật máy tính (ngoài @media) — `.bh` 100vh − 90px, min-height 480px.

## Phần 2 — tấm chọn món chừa vạch Home
- **A (chọn):** `.bh-khung:not(.bh-noi) { padding-bottom: calc(1rem + env(safe-area-inset-bottom)) }` — 1 dòng, áp mọi cỡ (máy tính / Android env() = 0 → 1rem
  như cũ). Không đụng `.bh-noi` (PIN, QR — hộp ở giữa màn).
- **B:** đặt trong @media điện thoại. Bỏ: iPad cũng có vạch Home; env() = 0 ở nơi khác nên luật chung đã an toàn.

## Ca thử ↔ nghiệm thu (1-1)
| Nghiệm thu của phiếu | Ca |
|---|---|
| Bố cục co giãn (cột flex cao đúng màn, `.bh` flex 1 / min-height 0), không phép trừ cố định, MỘT chỗ chừa thanh đáy | A1–A6 (dist a + nguồn b), đột biến BV-/VS- tương ứng; D6 (nội dung ngắn — bắt "bỏ flex:1") |
| "Xem giỏ" + nút cuối (Thu tiền / Đã nhận tiền, khung chọn món) trọn trên thanh đáy + nút tròn, 3 cỡ × 0/1/2 dải × giỏ 1 / 12 món | D1 (thanh Xem giỏ, mọi tổ hợp), D2 (khung giỏ), D3 (nút cuối giỏ, elementFromPoint), D4 (khung chọn món, vạch Home), D5 (trang không cuộn) |
| Màn PIN, popup | CHƯA KIỂM bằng bài thử (xem trang_thai.md) — `.bh-lop` là lớp fixed inset 0, z 1100 > thanh đáy 45 (đọc banHang.css + index.css); D4 đo tấm trượt cùng lớp |
| Rà ảnh MỌI màn chính 390×844, 2 dải | `viec/HIEN-THI-1/chup_man.js` (đo tràn ngang + nút cuối bị che + màn một khung cuộn) → `anh/truoc_*.jpg`, `anh/sau_*.jpg` |
| ≥ 769 px không đổi | A7 (luật máy tính giữ nguyên, không luật khung ngoài @media) + ảnh 1024×768 / 1280×800 trước / sau so từng điểm ảnh |
| Bài thử Playwright đỏ trên main, xanh sau vá; đột biến bỏ flex:1 / phép trừ → đỏ | bang_chung_do.txt mục 2–4 |
| Không đổi hành vi bán hàng, bản mẫu | chỉ CSS; `bash ban_mau_pos/chay_thu.sh` |

## Đường song song (K4)
- Mọi chỗ đọc `--chua-duoi`: `grep -n "chua-duoi" client/src -r` → index.css (`.main-content` padding — chỗ chừa duy nhất; `.chuong-noi` clamp vị trí nút
  chuông; `.thong-bao-giua` bottom "trên thanh giỏ") + banHang.css (`.bh` height — đã bỏ). Hai chỗ index.css vẫn đúng vì thanh "Xem giỏ" vẫn nằm ngay trên
  phần chừa.
- Mọi phép trừ chiều cao cố định khác theo `100vh/100dvh − …` ở điện thoại: `grep -n "100dvh\|100vh" client/src -r` — chỉ `.bh` là khung một màn; còn lại là
  max-height hộp / vị trí chuông (không phải khung chứa dải phía trên).
- Mọi tấm trượt từ đáy trong Bán hàng: `.bh-khung` (KhungChonMon khi `noi = !haiTrang`); ManPin / ManQr dùng `.bh-noi` (giữa màn).

## Luồng hợp lệ phải KHÔNG bị chặn / đổi (K5)
- 0 dải: thanh Xem giỏ vẫn sát thanh đáy (D1/D6 0 dải — xanh cả trên gốc).
- Máy tính bảng / máy tính hai cột: không đổi (A7 + ảnh so điểm ảnh).
- Các màn cuộn cả trang (Đơn, Khách, Kho…): không có lớp `o-ban-hang` → không đổi (ảnh trước / sau; chup_man không lỗi).
- Màn khách `/man-khach`: ngoài Layout, không đổi.
