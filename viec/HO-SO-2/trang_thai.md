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

## Lượt 2 — `/lam-viec HO-SO-2 tiep` (03.12.2026)
- Nhánh `viec/HO-SO-2`, cây sạch; fetch → HEAD `e15201f0` = FETCH_HEAD `e15201f0` (hook mở phiên đã kéo 41f67e7e → e15201f0); `git pull --ff-only` theo lời
  chủ quán: "Already up to date".
- `git log --oneline -3`:
  - `e15201f0 PHIEU: HO-SO-2 — bo han phan trac nghiem (chu quan 17:50: khong gui gi ve quan), chi con email / gioi tinh / hoa don an — chat ban 45`
  - `f25ae2b9 PHIEU: HO-SO-2 — chat duyet thay theo DUYET-MAU-0312: duyet phan ho so 41f67e7e; trac nghiem THAY: phan hoi an danh tren/duoi 80% + thong ke (chu quan 16:40) — chat ban 45`
  - `41f67e7e HO-SO-2: ke hoach (cho duyet) + trang thai; agent soat ke hoach da sua vao`
- Phiếu "Sửa duyệt 18:10": BỎ HẲN trắc nghiệm. Lượt 1 chưa viết dòng code trắc nghiệm nào → chỉ gỡ khỏi `ke_hoach.md` (bản 2).

## Câu hỏi
(chưa có — các chỗ máy chọn khác chữ phiếu ghi ở `ke_hoach.md` mục "Chỗ chọn cần chat xác nhận", đều nằm trong Nghiệm thu)

## Phát hiện
- P-1 Chính sách riêng tư `CHINH_SACH_RIENG_TU_v1` KHÔNG có trong kho POS (`find . -name "CHINH_SACH_RIENG_TU*"` → rỗng) — máy không đối chiếu được
  văn bản đã nêu dữ liệu trắc nghiệm / email / giới tính / thông tin hoá đơn chưa. Chat nhờ App KH kiểm và bổ sung nếu thiếu (C1).
- P-2 XOA-TK-1 (đã hẹn trong `HOP_DONG_API_KH.md`, chưa có code ở main: `grep -rn "xoa-tai-khoan" server` rỗng) ẩn danh hoá khách: khi làm cần
  xoá luôn email, giới tính, thông tin hoá đơn (`pos_khach_hoa_don`) của khách — HO-SO-2 thêm dữ liệu riêng tư mới.
- P-3 Cột `pos_customers.email` ĐÃ CÓ sẵn từ bảng gốc (`server/database.js:94`), không đường nào ghi (`grep -rln "email" server/routes` rỗng) —
  dữ liệu cũ (nếu có từ khôi phục) hiện đúng như đang lưu, không kiểm dạng lại (LUAT §6.6).
- P-4 Khôi phục sao lưu (`backup.js:446`, chỉ owner) ghi được `hoa_don_hien` (trang pos_settings) — chỉ chủ quán làm được, giữ luật khôi phục đang có (ngoài Nghiệm thu).
- P-5 Bản hẹn iPhone (XOA-TK-1 / THONG-BAO-1 / WALLET-1) cũng lấy "PHIEN_BAN kế tiếp sau v26" → ai gộp sau phải lấy số kế tiếp lúc gộp.
- P-6 Xoá khách "trắng" khi xoá đăng ký chờ (`server/routes/registrations.js:36`, ngoài Phạm vi) không xoá dòng `pos_khach_hoa_don` của SĐT đó → mồ côi
  (chỉ xảy ra khi công tắc bật và quầy đã nhập hoá đơn cho khách vừa đăng ký nhầm). Việc sau: thêm DELETE theo SĐT trong cùng giao dịch.
