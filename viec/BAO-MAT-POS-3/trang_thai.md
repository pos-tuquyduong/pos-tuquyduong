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

## Làm tiếp (05.12) — chat duyệt kế hoạch (commit 166dcfab)
- Đối chiếu: hook mở phiên kéo 125d83c8 → 166dcfab (PHIEU: chat duyệt). Cây sạch, nhánh viec/BAO-MAT-POS-3.
- Câu 1 CÓ → luật "người bị chạm là vai trò quản trị → chỉ chủ quán" cho PUT /:id (mọi thay đổi, trừ tự sửa tên mình) và DELETE /:id.
- Câu 2 CÓ → thu_BAOMATPOS1 A3.6 / A3.6c sửa (bài sửa thường, đỏ trên gốc ở A3.6).
- Màn: Settings.jsx ẩn Đổi mật khẩu / bật-tắt / Xóa ở dòng của mình và dòng quản trị khi không phải chủ quán (cờ `quan_tri` máy chủ trả ở GET /users).
- Người gác chặn: [B-BIMAT-CHU] chạy bài mới có cụm bí mật (JWT_…) chưa commit → commit trước rồi chạy (đúng luật skill); [B-TENCHU] `{ …; } > file`
  → tách lệnh; [B-CD-VITRI] `mkdir && cd … && cp` → bỏ cd; [B-PHANTICH] python heredoc + `&&` → ghi script ra nháp rồi chạy riêng;
  [G0-NGOAI] ghi script vào /tmp thiếu `/scratchpad` → ghi lại đúng thư mục nháp.
- Sự cố: công cụ Write cắt khoảng trắng cuối dòng trong chuỗi thay → `content.replace` không khớp `<button ` của Settings.jsx; đổi sang so theo
  từng dòng bỏ khoảng trắng cuối. Kết quả: 3 dòng `<button` / `className=…` mất khoảng trắng thừa cuối dòng (không đổi hành vi).
- Bài thử lần đầu: ca K5 T2.3 / T2.4 / T3.6 đỏ LÂY trên gốc (ca trước đã xoá / đổi mật khẩu cùng tài khoản) → tách tài khoản riêng mỗi ca.
- Ngân sách: code +59 / −28 dòng (≤ 120). Thử: thu_BAOMATPOS3 304 dòng + thu_BAOMATPOS1 ±4 → VƯỢT ~250 khoảng 55 dòng — do phần Câu 1 (Q1.x) và
  phần màn (M1–M4) chat thêm vào lúc duyệt.

## Chỗ vá → đột biến (viec/BAO-MAT-POS-3/dot_bien.py — 31 đột biến, đối chứng 33/0 xanh, BẮT 31/31)
| Chỗ vá | Đột biến |
|---|---|
| users.js POST / — chanQuanTri(role) | BV-TAO-QUAN-TRI |
| users.js PUT /:id — chanQuanTri(người khác, vai trò mới) | BV-SUA-QUAN-TRI · VS-SUA-CHI-VAI-MOI · VS-SUA-CHAN-CA-MINH · VS-SUA-LUON-XET-VAI-MOI |
| users.js vaiTroQuanTri (vị từ) | VS-BO-MANAGE-USERS · VS-BO-MANAGE-PERMISSIONS · VS-CHI-THEO-QUYEN · VS-CHI-TEN-MANAGER |
| users.js chanQuanTri — chủ quán miễn | VS-CHU-QUAN-KHONG-MIEN |
| users.js DELETE /:id — chanQuanTri sau luật tự xoá | BV-XOA-QUAN-TRI · VS-XOA-TRUOC-TU-XOA |
| users.js PUT /:id/password — của mình | BV-TU-DAT-LAI · VS-SO-CHUOI-ID |
| users.js PUT /:id/password — quản trị khác | BV-DAT-LAI-QUAN-TRI · VS-DAT-LAI-XET-NGUOI-GOI |
| auth.js /login catch | BV-LOI-LOGIN · VS-LOI-GHEP-CHU |
| users.js PUT /permissions/:role catch | BV-LOI-QUYEN |
| membership.js 6 catch | BV-LOI-MS-STATUS · BV-LOI-MS-NHATKY · BV-LOI-MS-PIN-DOC · BV-LOI-MS-PIN-DAT · BV-LOI-MS-CAP · BV-LOI-MS-THUHOI |
| users.js GET / cờ quan_tri | BV-CO-QUAN-TRI |
| Settings.jsx anNutTaiKhoan | BV-AN-NUT-HAM · VS-AN-NUT-SO-CHUOI · VS-AN-NUT-QUEN-CHU-QUAN |
| Settings.jsx dòng bảng dùng anNut / bọc nút | BV-AN-NUT-DONG · BV-AN-NUT-BAT-TAT |

## Câu hỏi
(đã trả lời ở phiếu 05.12 — giữ để đối chiếu)
1. (ke_hoach.md mục 5) Quản lý tắt / xoá / hạ vai trò / đổi tên một QUẢN LÝ KHÁC qua PUT /:id, DELETE /:id — nghiệm thu chưa nói. Đề xuất: cùng luật
   "người bị chạm là vai trò quản trị → chỉ chủ quán". Chat duyệt thì làm; không thì làm đúng nghiệm thu + ghi Phát hiện.
2. Bài cũ `cong_cu/thu_BAOMATPOS1.js` A3.6 / A3.6c khoá "quản lý tạo / nâng manager = K5" — trái nghiệm thu A1 mới; theo LUAT §6.8 máy sửa như bài
   sửa thường (đỏ trên gốc, `SỐ CA`). Chat xác nhận là đủ.

## Phát hiện
- 55 chỗ `res.status(500).json({ error: err.message })` ở 15 file route ngoài Phạm vi (bảng trong ke_hoach.md mục 0).
- `client/src/pages/Settings.jsx:960-965` nút "Đổi mật khẩu" hiện cả ở dòng tài khoản đang đăng nhập.
