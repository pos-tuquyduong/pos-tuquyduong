# CAN-DUYET-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (08.12.2026)
- Nhánh: `viec/CAN-DUYET-2` · cây sạch · `git fetch origin viec/CAN-DUYET-2` → HEAD `4d9c40b` = FETCH_HEAD `4d9c40b` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  4d9c40b PHIEU: CAN-DUYET-2 — chỉnh ví tay, Kim Cương, huỷ gift card qua Cần duyệt (chờ duyệt kế hoạch)
  8a1b696 Merge pull request #200 from pos-tuquyduong/viec/NHU-CAU-BANG-1
  0f5362e PHIEU: NHU-CAU-BANG-1 — chat bàn 49 ghép main 65ad9eaf, HEAD ĐÃ KIỂM e50e1ed5
  ```
- Phiếu dặn "Nếu HUY-LIEN-2 đã gộp lúc làm → ghép main trước": máy **không kiểm được** — người gác chặn `git fetch origin main`
  (GIT-KEO), `git ls-remote` (GIT-LENH) và `gh` (B-CHUONGTRINH). Nhánh đứng trên main `8a1b696f` (đúng mốc chủ quán ghi). Ghép main là việc
  của chủ quán / chat (máy cấm `git merge`) — xem `ke_hoach.md` mục 9.

## Bước 3 — kế hoạch
- `ke_hoach.md` viết xong; phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG ở đây.
- Soát kế hoạch bằng agent phụ chỉ đọc (4 câu): nhận cách ngắn hơn cho C3 (quản lý xin + duyệt một giao dịch, 4 route cũ giữ nguyên), thêm ca
  và đường song song sót (ViecNoi, CaiDatViec ô để biết, Customers.jsx, xoá tài khoản) — chi tiết `ke_hoach.md` mục 10.

## Phát hiện
- `server/routes/backup.js:84` (ngoài Phạm vi): nhãn "Yêu cầu duyệt · sổ in gift card" — sau việc này bảng còn chứa yêu cầu ví / hạng / huỷ gift;
  chỉ là chữ hiển thị, không sửa.
