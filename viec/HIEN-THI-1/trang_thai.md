# HIEN-THI-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (12.12.2026 07:56 giờ VN)
- Nhánh: viec/HIEN-THI-1 · cây sạch
- HEAD 801454d · FETCH_HEAD 801454d (bằng nhau — không kéo)
- git log --oneline -3:
  801454d PHIEU: HIEN-THI-1 — iPhone: thanh Xem giỏ bị che, rà soát hiển thị (chủ quán báo 12.12 07:54)
  d03494d Merge pull request #223 from pos-tuquyduong/viec/SDC-MA-1
  e33ab8a PHIEU: SDC-MA-1 — ghép nối đuôi sau DON-THU-2 (#222), HEAD ĐÃ KIỂM af5a1858

## Đo trước khi sửa (K1)
- Máy chủ thật + kho tạm (gia_lap), client/dist gốc, Chromium 390×844 giả lập safe-area 47 / 34 (env() thay trong CSS được phục vụ):
  có dải trạm in → đáy thanh "Xem giỏ" 776 > vạch 721 (đỉnh nút tròn); trang cuộn thừa 56 px = chiều cao dải. Không dải → 720 ≤ 721.
- Giả thuyết phiếu đúng một phần: dải "Đang bán không kiểm kho" KHÔNG làm tụt — nó nằm trong cột món (`BanHangMoi.jsx`, `<DaiBanKhongKiem />` đầu `cotMon`).
  Thủ phạm là các dải của khung chung (`Layout.jsx`: `.khu-dai` — mất mạng / trạm in / Ahamove — và `DaiViec`) nằm trên `.bh`.
- Lỗi thứ hai cùng khuôn đo được: tấm chọn món (`.bh-khung` trượt từ đáy) — nút cuối "Xoá khỏi giỏ" đáy 828 > 810 (vùng vạch Home) ở 390×844.

## Bảng chỗ vá → đột biến (viec/HIEN-THI-1/dot_bien.py — 22/22 ĐÚNG)
| Chỗ vá | Đột biến |
|---|---|
| `banHang.css` @media điện thoại: `.bh { flex: 1; min-height: 0; height: auto }` (dist + nguồn) | BV-quay-lai-phep-tru-co-dinh · BV-bo-flex-1 · VS-flex-0-khong-gian · VS-bo-min-height-0 · VS-giu-them-phep-tru-sau-flex · BV-nguon-quay-lai-phep-tru |
| `banHang.css` @media điện thoại: `.o-ban-hang .main-content { display: flex; flex-direction: column; height: 100vh→100dvh − env(top) }` | BV-bo-khung-cot-flex · VS-khung-cot-ngang · VS-khung-chi-100vh-khong-dvh · VS-khung-dvh-khong-tru-thanh-gio · VS-khung-min-height-khong-chot-cao · VS-khung-ro-ra-may-tinh · VS-cho-day-hai-lan |
| `banHang.css`: `.bh-khung:not(.bh-noi) { padding-bottom: calc(1rem + env(safe-area-inset-bottom)) }` | BV-bo-cho-vach-home · VS-cho-vach-home-thieu-env · VS-dien-thoai-dat-lai-padding-khung · BV-nguon-bo-cho-vach-home |
| nối khung (`Layout.jsx` lớp `o-ban-hang`, có sẵn) + bộ kiểm gọi bài | BV-layout-bo-lop-o-ban-hang · BV-bo-chay-bai-khoi-bo-kiem |
| đối chứng ngược K5 (đổi vô hại → phải XANH) | K5-flex-viet-day-du · K5-doi-thu-tu-khai-bh · K5-them-luat-vo-hai |

Tầng Chromium (phần D, ngoài SỐ CA): "quay lại phép trừ" = code gốc → 22/66; "bỏ flex:1" trên dist đã vá → D6 đỏ 9 ca (bang_chung_do.txt mục 4).

## Phát hiện (không sửa — ngoài việc hoặc lớn)
- Hàng tiêu đề màn Bán hàng ở 390 px khi có nút "Tạm dừng": tên quán cắt còn "Tứ Qu…" (dấu … có chủ ý, mọi nút trọn, không tràn ngang — đo bằng chup_man).
  Muốn hiện đủ tên là thiết kế lại hàng tiêu đề → hỏi chủ quán / sửa bản mẫu trước (CLAUDE.md mục 9), không làm ở đây.
- Màn Khách 390 px: chữ gợi ý ô "SĐT khách chưa có trong danh sách" dài hơn ô nên bị cắt (chỉ chữ gợi ý, ô và nút "Cấp mã" trọn).
- Phiếu ghi Phạm vi `tu_thu/**` nhưng thư mục thật là `cong_cu/tu_thu/` (cổng so nguyên văn) — việc này không sửa bộ tự thử; công cụ chụp đặt ở `viec/HIEN-THI-1/chup_man.js`.
- `elementFromPoint` ở TÂM nút không bắt được nút bị che MỘT PHẦN: D3 trên gốc báo "không che: true" cho "Đã nhận tiền" dù đáy nút 751 đã nằm dưới đỉnh thanh
  đáy 746 (390×844: 844 − 34 − 64) — tâm nút còn ở trên. Bài này vì thế so thêm toạ độ đáy với vạch. Bài cũ nào chỉ dựa elementFromPoint ở tâm để nói
  "không bị che" có cùng giới hạn (chưa rà từng bài — đề xuất ở ## Bài học).
