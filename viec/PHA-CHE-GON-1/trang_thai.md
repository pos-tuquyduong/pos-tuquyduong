# PHA-CHE-GON-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/PHA-CHE-GON-1`. HEAD = FETCH_HEAD = `dd64334` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - dd64334 PHIEU: PHA-CHE-GON-1 — Kho › Pha chế the mon xep theo viec can lam, cong thuc & cach pha nhan theo so phan, So cach pha (Sonnet, thuong) — chu quan duyet demo 04.12 16:51 — chat ban 46
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827

## Phát hiện
- B1 ghi nút "Thêm công thức →" tới Kho › Món & công thức **đúng món đó**, nhưng `SanPham.jsx` giữ món đang mở trong state riêng (`chon`, dòng 121) và KHÔNG
  nhận prop nào từ ngoài; file đó nằm NGOÀI Phạm vi của phiếu. Làm trong phạm vi: nút mở đúng TAB Món & công thức (chưa tới đúng món). Muốn tới đúng món:
  việc sau cho `SanPham.jsx` nhận prop `moMon` (id) — index.jsx đã sẵn chỗ truyền.
