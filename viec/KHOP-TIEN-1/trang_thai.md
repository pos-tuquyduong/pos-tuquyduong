# KHOP-TIEN-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KHOP-TIEN-1 · cây sạch
- HEAD ed6177c · FETCH_HEAD ed6177c (bằng nhau → không kéo)
- git log --oneline -3:
  - ed6177c PHIEU: KHOP-TIEN-1 — bộ kiểm một số tiền mọi nơi, POS ↔ App KH, giả lập hai đường
  - d290823 Merge pull request #258 from pos-tuquyduong/viec/LOI-NHO-1
  - af4450f GOP-LOI-NHO-1: ghép main 533e9cd7 (#257, chỉ .md) + HEAD ĐÃ KIỂM

## Lượt 1 — đọc + kế hoạch (CHỜ DUYỆT)
- Phiếu là việc TIỀN, ghi "Lần chạy đầu: CHỈ đọc code + viết `ke_hoach.md` … rồi DỪNG chờ duyệt" → lượt này KHÔNG sửa code nào ngoài `viec/KHOP-TIEN-1/`.
- Đã viết: `ban_do_so_tien.md` (31 đại lượng, 19 nơi hiện, 14 phát hiện; kiểm máy 331 trích `file:dòng` — 0 lỗi; soi tay 28 dòng mẫu — 28/28 đúng),
  `ke_hoach.md` (phương án, 36 đơn tầng nhanh, 33 đột biến, ca ↔ nghiệm thu, 6 câu hỏi có đề xuất).
- Đo bộ kiểm gốc trên máy mây (HEAD ed6177c): `npm test` ~990 s (06:07:49 → 06:24:19), 242 đạt · 3 hỏng · 2 cảnh báo. Ba hỏng do kho NÔNG
  (`git rev-parse --is-shallow-repository` = true; `git cat-file -t cbbb809` → không có): `thu_BH2` (bad revision cbbb809..HEAD), `thu_SAOLUUDEM1` B3
  ("không đo được"), `thu_NDAPI1` A2 (so với gốc). Không phải lỗi code; trên máy có đủ lịch sử (cổng PR) không gặp. Không tự `--unshallow` vì bước 1.3
  chỉ cho làm khi HEAD / FETCH_HEAD lệch hai phía.
- Người gác chặn trong lượt: `git ls-remote`, `gh` (không liệt kê được nhánh `viec/*` song song — §9.3, ghi ở kế hoạch mục 2), `git rev-list`,
  `ReadNotifications`, công cụ bộ nhớ `memory_list`, lệnh có `$(( ))` / `${…}` / `time`, python heredoc ghép lệnh khác → viết script ra nháp rồi chạy riêng.
- Soát kế hoạch bằng agent chỉ đọc (4 câu của bước 3): 6 lỗi phải sửa + 6 gợi ý — đã kiểm lại trong code rồi sửa vào kế hoạch (`ke_hoach.md` mục 13):
  thêm đơn D36–D43, thêm đột biến #1 #4 #13 #24 + tổ hợp hiếm, thêm nơi đọc (báo cáo `/sales` `/products` `/balance` `/staff`, `tienDuPhong`, két đơn thử,
  thông báo tiền về, menu App, `/kh/don-app`, `/nhan-diem`, `/gift-card/da-mua`, `/the-vi`), dùng lại `dungDuLieu` + `dungMonThu` → tầng đầy đủ làm trong việc này.

## Phát hiện
- Phiếu, bảng tình huống lỗi, dòng "Điểm tính cả phần trừ ví" trái `QUYET_DINH_CHU_QUAN.md:136` ("TIÊU tiền tài khoản THÌ tích điểm") → trọng tài theo sổ QĐ
  (LUAT §2), phần quà chào mừng / phí giao không tích.
Chi tiết ở `ban_do_so_tien.md` mục 5 (P1–P14) — không sửa, chờ chủ quán (kế hoạch mục 12, Q1–Q2). Ngoài phạm vi thêm:
- `npm test` gốc trên máy mây ~990 s — đã vượt trần 900 s của cổng A13 (`tu_chay/cong.js:322`), cùng hướng Phát hiện 9 của LOI-NHO-1 (`--day-du` 1003 s).
- Ba bài thử (`thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1`) đỏ trên kho nông vì đọc lịch sử git — bộ kiểm đỏ ở máy mây mở từ bản chụp nông dù code đúng.

## Câu hỏi
Xem `ke_hoach.md` mục 12 (Q1–Q6), mỗi câu có đề xuất. Chờ duyệt kế hoạch.

## Lượt 2 — làm tiếp sau duyệt (`/lam-viec KHOP-TIEN-1 tiep`)
- Đối chiếu bản chụp: nhánh viec/KHOP-TIEN-1, cây sạch; hook mở phiên đã kéo 2cab3f7 → 603933e; HEAD 603933e · FETCH_HEAD 603933e (bằng nhau → không kéo)
- git log --oneline -3:
  - 603933e PHIEU: KHOP-TIEN-1 — chủ quán duyệt kế hoạch (1B, 2–6, 7 đồng ý)
  - 2cab3f7 KHOP-TIEN-1: bản đồ số tiền + kế hoạch (CHỜ DUYỆT) — chưa sửa code
  - ed6177c PHIEU: KHOP-TIEN-1 — bộ kiểm một số tiền mọi nơi, POS ↔ App KH, giả lập hai đường
- Duyệt (phiếu mục cuối): Q1 = B (không danh sách đã biết; tầng nhanh CHƯA đăng ký, chỉ `thu_KHOPTIEN1.js` vào phần thường), Q2 làm tròn theo DÒNG,
  Q3–Q6 như đề xuất, Q7 nâng trần A13 ở KHUNG-GIO-2.
