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

## Bước 4–7 — làm theo kế hoạch bản 2
- Bài thử viết trước: `cong_cu/thu_HOSO2.js` (97fdf87c) — trên gốc 97fdf87c **10 đạt · 59 hỏng**; HEAD **70 đạt · 0 hỏng** (`bang_chung_do.txt`).
- Bài cũ sửa danh sách trắng (LUAT §6.7): `thu_KH1.js` E1 (gốc 156/1 → 157/0), `thu_ANHMON2.js` E6 (gốc 25/1 → 26/0) — cả hai đỏ trên gốc → bài sửa thường.
- Bài cũ xanh không đổi: thu_KHSDT1 95/0 · thu_MATKHAU1 95/0 · thu_KHACHAPP1 100/0 · thu_CT1a 75/0 · thu_HOPDONG_KH (qua npm test).
- `npm test` PASS 160 · FAIL 0; `--day-du` PASS 164 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn, không do việc này).

### Chỗ vá → đột biến (`python3 viec/HO-SO-2/dot_bien.py`, ĐỐI CHỨNG xanh 70/0 → **20/20 BẮT**)
| Chỗ vá | Đột biến |
|---|---|
| `hoSoKhach.chuanEmail` (dạng + trần 120) | BV-EMAIL · VS-EMAIL-121 · VS-EMAIL-119 |
| `hoSoKhach.chuanGioiTinh` | BV-GIOI-TINH |
| `kh/index.js` hồ sơ trả email / gioi_tinh | BV-HOSO-EMAIL |
| `kh/index.js` PUT /toi kiểm hết rồi mới ghi | VS-EMAIL-GHI-TRUOC |
| `customers-v2.js` PUT ho-so quyền manage_users | BV-QUYEN-HO-SO |
| `customers-v2.js` không tạo khách | VS-QUAY-TAO-KHACH |
| công tắc: /api/kh nhận | BV-CONG-TAC-NHAN |
| công tắc: /api/kh trả | BV-CONG-TAC-TRA |
| công tắc: quầy trả | VS-CONG-TAC-QUAY |
| `settings.js` chỉ chủ quán đổi | VS-CONG-TAC-QUAN-LY |
| `settings.js` chỉ nhận 0/1 | BV-CONG-TAC-01 |
| bước 062: mặc định tắt, không đè | VS-CONG-TAC-MAC-DINH · VS-062-DE-CAI-DAT |
| `hoSoKhach.chuanHoaDon` MST | BV-MST · VS-MST-11 |
| `hoSoKhach.ghiHoaDon` UPSERT | BV-UPSERT |
| `backup.js` sao lưu bảng mới | BV-SAO-LUU |
| `donThu.js` dọn dữ liệu thử | BV-DON-THU |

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
