# HO-SO-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (03.12.2026)
- Nhánh: `viec/HO-SO-2`; cây sạch; `git fetch origin viec/HO-SO-2` → HEAD `5e5ca46` · FETCH_HEAD `5e5ca46` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `5e5ca46 PHIEU: HO-SO-2 — ho so day du: trac nghiem rut gon, email, gioi tinh; xuat hoa don lam san nhung an (Opus, cho duyet ke hoach) — chu quan duyet mau 03.12 14:40 — chat ban 45`
  - `883f237 Merge pull request #140 from pos-tuquyduong/viec/BAO-MAT-POS-2`
  - `e92ff18 Merge pull request #139 from pos-tuquyduong/viec/KHO-SUA-LOAT-2`
- Có commit `PHIEU: HO-SO-2` (5e5ca46).

## Bước 2–3
- Đã đọc phiếu, code vùng sửa (xem `ke_hoach.md` mục "Đã đọc"), viết `ke_hoach.md`.
- Phiếu dặn **Chờ duyệt kế hoạch** → commit + push kế hoạch, DỪNG ở bước 3.

## Câu hỏi
(chưa có — các chỗ máy chọn khác chữ phiếu ghi ở `ke_hoach.md` mục "Chỗ chọn cần chat xác nhận", đều nằm trong Nghiệm thu)

## Phát hiện
- P-1 Chính sách riêng tư `CHINH_SACH_RIENG_TU_v1` KHÔNG có trong kho POS (`find . -name "CHINH_SACH_RIENG_TU*"` → rỗng) — máy không đối chiếu được
  văn bản đã nêu dữ liệu trắc nghiệm / email / giới tính / thông tin hoá đơn chưa. Chat nhờ App KH kiểm và bổ sung nếu thiếu (C1).
- P-2 XOA-TK-1 (đã hẹn trong `HOP_DONG_API_KH.md`, chưa có code ở main: `grep -rn "xoa-tai-khoan" server` rỗng) ẩn danh hoá khách: khi làm cần
  xoá luôn thể trạng (`pos_kh_the_trang`), email, giới tính, thông tin hoá đơn (`pos_khach_hoa_don`) của khách — HO-SO-2 thêm dữ liệu riêng tư mới.
- P-3 Cột `pos_customers.email` ĐÃ CÓ sẵn từ bảng gốc (`server/database.js:94`), không đường nào ghi (`grep -rln "email" server/routes` rỗng) —
  dữ liệu cũ (nếu có từ khôi phục) hiện đúng như đang lưu, không kiểm dạng lại (LUAT §6.6).
- P-4 Khôi phục sao lưu (`backup.js:446`, chỉ owner) ghi được `hoa_don_hien` (trang pos_settings) và bản cũ hơn lần khách xoá thể trạng sẽ đưa lại dòng đã xoá — cùng loại với "bản sao lưu cũ còn dữ liệu tối đa
  12 tháng" của XOA-TK-1. Máy không đổi luật khôi phục (ngoài Nghiệm thu); chat cân nhắc có đưa `pos_kh_the_trang` vào danh sách không khôi phục.
- P-5 Bản hẹn iPhone (XOA-TK-1 / THONG-BAO-1 / WALLET-1) cũng lấy "PHIEN_BAN kế tiếp sau v26" → ai gộp sau phải lấy số kế tiếp lúc gộp.
