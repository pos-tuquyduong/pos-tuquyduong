# ANH-XEM-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- Nhánh: `viec/ANH-XEM-1` · cây sạch · `git fetch origin viec/ANH-XEM-1` → HEAD `76694d9` = FETCH_HEAD `76694d9` (không kéo).
- `git log --oneline -3`:
  - 76694d9 PHIEU: ANH-XEM-1 — mọi ảnh ở màn quản lý: bấm xem to + Tải ảnh về
  - f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
  - 5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c

## Bảng rà K4 — mọi chỗ có ảnh do người tải lên (grep `type="file"` · `<img` · `OAnhThe` · `AnhNho` trong client/src, đọc 08.12)
| Chỗ | File | Trước | Sau |
|---|---|---|---|
| Ảnh món (sửa) | Kho/SanPham.jsx `AnhMonSua` | tải về có, xem to chưa | bấm ảnh → hộp xem (có Tải ảnh về); nút Tải ảnh về cạnh ảnh giữ nguyên (ANH-TAI-1) |
| Ảnh món (thêm mới, chưa lưu — blob ở máy) | Kho/SanPham.jsx `AnhMonMoi` | không | bấm ảnh → hộp xem, KHÔNG có Tải ảnh về (ảnh chưa nằm ở máy chủ) |
| Ảnh "thẻ" (hạng, gói nạp, gift, quà, nhóm, 3 ô cố định) | BanHang/AnhMon.jsx `OAnhThe` / `OAnhCoDinh`; 5 màn truyền `layTep` | bấm = chọn tệp | bấm = xem to; Đổi ảnh / Chọn ảnh (chủ quán) · Xoá ảnh (chủ quán) · Tải ảnh về (ai xem cũng thấy) |
| Ảnh nguyên liệu — đầu thẻ | Kho/TheNguyenLieu.jsx `AnhNho` (56 px) | không | bấm → hộp xem (Tải ảnh về từ data URL) |
| Ảnh nguyên liệu — khối sửa ảnh | Kho/AnhNguyenLieu.jsx `KhoiAnh` | không | bấm → hộp xem; thêm nút Tải ảnh về (ảnh đã lưu) |
| Ảnh nguyên liệu — danh sách Nguyên liệu / Tồn kho | Kho/NguyenLieu.jsx · TonKho.jsx `AnhNho` 36 px | — | GIỮ: bấm cả thẻ = mở thẻ nguyên liệu (xem to ở đầu thẻ). Đổi thành xem ảnh sẽ cướp cú bấm mở thẻ. |
| Ảnh món — lưới Kho › Món | Kho/DanhSachMon.jsx `AnhMon` | — | GIỮ: bấm thẻ = mở màn sửa món (xem to ở đó). |
| Ảnh hoá đơn phiếu kho | Kho/XemPhieu.jsx `AnhHoaDon` | xem to riêng `.kho-anh-to` | khuôn chung + nút Tải ảnh về dưới mỗi ảnh; bỏ `.kho-anh-to` (kho.css) |
| Ảnh chụp lúc nhận hàng | Kho/NhanHang.jsx | — | KHÔNG có ảnh hiện ra (chỉ dòng "≈ n KB", ảnh chưa gửi) → không có gì để xem |
| Logo quán | InvoiceSettings.jsx (`.logo-preview`, data URL) | không | bấm → hộp xem; thêm nút Tải ảnh về |
| Logo quán ở Settings.jsx | — | — | phiếu ghi "~dòng 700, logoApi": grep `logo` trong Settings.jsx = 0 chỗ — không có |
| Ảnh riêng dòng nhu cầu | CaiDat/NhuCau.jsx | không | ô tròn trong danh sách GIỮ việc mở bảng chọn biểu tượng; trong bảng (đang có ảnh riêng) thêm ảnh 48 px bấm xem to + Tải ảnh về |
| Ảnh khác `<img>` | TheQr, Layout, InvoicePreview, ManKhach/TrangRanh, Login | — | không phải ô ảnh quản lý (QR, logo đầu trang, xem trước hoá đơn, màn khách) — A5 |
