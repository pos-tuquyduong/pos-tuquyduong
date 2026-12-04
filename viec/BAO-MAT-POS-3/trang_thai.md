# Trạng thái BAO-MAT-POS-3

## Bước 1 — đối chiếu bản chụp
- Nhánh: viec/BAO-MAT-POS-3 · cây sạch · HEAD fbc3065 = FETCH_HEAD fbc3065 (bằng nhau, không kéo)
- git log --oneline -3:
  - fbc3065 PHIEU: BAO-MAT-POS-3 — chat ban 46 soan theo DUYET_TRUOC_10122026 (chu quan 03.12) — mo som theo chu quan 04.12 18:54
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827

## Bước 2–3 — đọc + kế hoạch
- Đã đọc: phieu.md, CLAUDE.md, KHUON_LOI.md, CHECKLIST B1–B7, users.js, auth.js (routes + middleware), membership.js, thu_BAOMATPOS1.js A3.
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **Chờ duyệt kế hoạch** → DỪNG ở đây, chưa viết bài thử / chưa sửa code.

- Kho nông (shallow) làm 3 bài cũ đỏ oan ở stop hook (`bad revision cbbb809`) → đã `git fetch --unshallow origin viec/BAO-MAT-POS-3` (chỉ tải lịch sử).
- Agent phụ soát kế hoạch: đã bổ sung 6 điểm vào ke_hoach.md mục 6b.

## Câu hỏi
1. (ke_hoach.md mục 5) Quản lý tắt / xoá / hạ vai trò / đổi tên một QUẢN LÝ KHÁC qua PUT /:id, DELETE /:id — nghiệm thu chưa nói. Đề xuất: cùng luật
   "người bị chạm là vai trò quản trị → chỉ chủ quán". Chat duyệt thì làm; không thì làm đúng nghiệm thu + ghi Phát hiện.
2. Bài cũ `cong_cu/thu_BAOMATPOS1.js` A3.6 / A3.6c khoá "quản lý tạo / nâng manager = K5" — trái nghiệm thu A1 mới; theo LUAT §6.8 máy sửa như bài
   sửa thường (đỏ trên gốc, `SỐ CA`). Chat xác nhận là đủ.

## Phát hiện
- 55 chỗ `res.status(500).json({ error: err.message })` ở 15 file route ngoài Phạm vi (bảng trong ke_hoach.md mục 0).
- `client/src/pages/Settings.jsx:960-965` nút "Đổi mật khẩu" hiện cả ở dòng tài khoản đang đăng nhập.
