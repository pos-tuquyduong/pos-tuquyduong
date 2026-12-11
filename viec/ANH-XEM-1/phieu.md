# ANH-XEM-1 — Mọi ảnh ở màn quản lý: bấm vào xem to + nút "Tải ảnh về" (một khuôn chung)

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 10:40 (main f17fa62e). Việc THƯỜNG (giao diện) → chạy thẳng, không chờ duyệt.
     Chủ quán 08.12 10:22 (ảnh màn Hạng thành viên + màn sửa món): "Các loại ảnh đại diện này (phần member chưa có nút tải về, rà soát xem chỗ nào còn thiếu thì
     bổ sung). Và các ảnh này nên cho bấm vào để hiện to lên được để xem được."
     CHAT ĐÃ ĐỌC (main f17fa62e) — các chỗ có ảnh do người tải lên (grep `type="file"` + `Xoá ảnh` trong client/src):
     | Chỗ | File | Xem to | Tải về |
     | Ảnh món | Kho/SanPham.jsx (~dòng 100–125: Đổi ảnh · Xoá ảnh · Tải ảnh về — ANH-TAI-1 dùng `api.taiTep` + `luuAnhVe` ở Kho/chung.js:184) | CHƯA | CÓ |
     | Ảnh "thẻ": hạng thẻ, gói nạp, gift card, quà đổi điểm, nhóm món, 3 ô cố định Tất cả / Nạp tiền / Thẻ thành viên | BanHang/AnhMon.jsx `OAnhThe` / `OAnhCoDinh` (~dòng 76–125), dùng ở CaiDat/HangThe.jsx, CaiDat/GoiNap.jsx, CaiDat/GiftCard.jsx, Settings.jsx (quà), Kho/DanhSachMon.jsx (nhóm) | CHƯA — bấm ảnh hiện đang MỞ CHỌN TỆP (label) | CHƯA |
     | Ảnh nguyên liệu | Kho/AnhNguyenLieu.jsx (byte qua GET /kho/nguyen-lieu/:id/anh cần đăng nhập → data URL) | CHƯA | CHƯA |
     | Ảnh hoá đơn phiếu kho | Kho/XemPhieu.jsx (~dòng 60–68: bấm ảnh → `.kho-anh-to`, kho.css:73) | CÓ (riêng) | CHƯA |
     | Ảnh chụp lúc nhận hàng | Kho/NhanHang.jsx (~dòng 154) | máy rà | máy rà |
     | Logo quán | Settings.jsx (~dòng 700, logoApi) · InvoiceSettings.jsx (~dòng 893) | máy rà | máy rà |
     | Ảnh riêng dòng nhu cầu (App) | CaiDat/NhuCau.jsx (~dòng 140) | CHƯA | CHƯA |
     Máy rà lại bằng grep (K4) — chỗ nào chat sót thì thêm vào bảng trong trang_thai.md và làm luôn.
     QUAN-TT-1 (đang chạy) cũng sửa Settings.jsx + Kho/SanPham.jsx → việc này gộp SAU QUAN-TT-1, chat ghép main. Sửa hai tệp đó ít dòng nhất có thể. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 **Một khuôn chung** `client/src/components/XemAnh.jsx`: hộp xem ảnh to (nền tối, ảnh vừa màn — tối đa ~96vw × 85vh, giữ tỉ lệ; đóng bằng ✕, bấm ra ngoài, phím Esc;
  điện thoại 390 px không tràn). Trong hộp: tên ảnh (vd "Ảnh hạng Kim Cương") + nút **"Tải ảnh về"** (tải đúng bản máy chủ đang lưu, không vẽ lại / nén lại — dời `luuAnhVe` /
  `tenTepAnh` từ Kho/chung.js lên một chỗ dùng chung, Kho/chung.js nhập lại từ đó; tên tệp theo tên món / hạng / gói…, không dấu). Ảnh lấy bằng data URL (nguyên liệu) cũng tải được.
- A2 **Bấm vào ảnh nhỏ = xem to** ở MỌI chỗ trong bảng trên (và chỗ máy rà thêm). Ảnh hoá đơn phiếu kho chuyển sang khuôn chung (bỏ `.kho-anh-to` riêng nếu không còn ai dùng).
  Chưa có ảnh (hình ly / biểu tượng mặc định) → bấm không mở gì.
- A3 **Ô ảnh "thẻ" (OAnhThe)**: bấm ảnh KHÔNG còn mở chọn tệp. Cạnh ảnh, giống ảnh món: **"Đổi ảnh"** (chỉ người được sửa — chủ quán như hôm nay) · **"Xoá ảnh"** (như hôm nay) ·
  **"Tải ảnh về"** (khi có ảnh). Chưa có ảnh thì nút là "Chọn ảnh". Quyền như hôm nay, không đổi máy chủ.
- A4 Mọi chỗ còn thiếu nút **"Tải ảnh về"** cạnh ảnh thì thêm (nguyên liệu, logo, nhu cầu, ảnh hoá đơn…) — cùng khuôn với ảnh món. Ai xem được ảnh đó thì tải được.
- A5 KHÔNG đổi: màn Bán hàng / giỏ / tab nhóm (bấm thẻ món là thêm vào giỏ — không mở xem to), hoá đơn / tem, máy chủ, quyền, cách thu nhỏ ảnh khi tải lên.
- A6 Bài thử ĐỎ trên gốc `cong_cu/thu_ANHXEM1.js` (dựng màn thật bằng bundle như các bài TramIn / AnhMon, không dò chuỗi): bấm ảnh nhỏ ở từng chỗ → hộp xem mở, đúng ảnh;
  ✕ / ngoài / Esc đóng; chưa có ảnh → không mở; OAnhThe: bấm ảnh KHÔNG mở chọn tệp, nút Đổi ảnh mới mở, người không phải chủ quán không thấy Đổi / Xoá; "Tải ảnh về" gọi đúng
  đường ảnh + lưu đúng khối byte trả về (không qua canvas) với tên tệp đúng; màn Bán hàng bấm thẻ món vẫn thêm vào giỏ (K5). Đột biến từng vế. `npm test`, build dist,
  `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A7 Thử tay (chủ quán): (1) Cài đặt › Hạng thành viên → bấm ảnh Kim Cương → hiện to → "Tải ảnh về" → máy lưu tệp. (2) Kho › món → bấm ảnh món → hiện to.
  (3) Bấm "Đổi ảnh" ở một hạng → chọn ảnh mới → ảnh đổi.

## KHÔNG làm
- Không đổi máy chủ, cách lưu / thu nhỏ ảnh, quyền sửa ảnh, bản mẫu ban_mau_pos, màn Bán hàng.

## Phạm vi
- viec/ANH-XEM-1/**
- client/src/components/XemAnh.jsx
- client/src/utils/anh*.js
- client/src/pages/BanHang/AnhMon.jsx
- client/src/pages/Kho/**
- client/src/pages/CaiDat/**
- client/src/pages/Settings.jsx
- client/src/pages/InvoiceSettings.jsx
- client/src/index.css
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~150 dòng code + ~250 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa client/src/utils/api.js (CHONG-TRUNG-1 đang sửa) — `api.taiTep` có sẵn đủ dùng.
