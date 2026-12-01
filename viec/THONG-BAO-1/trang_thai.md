# THONG-BAO-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (01.12.2026)
- Nhánh: viec/THONG-BAO-1 · cây sạch · fetch được.
- HEAD 095cfb3 · FETCH_HEAD 095cfb3 → bằng nhau, không kéo.
- `git log --oneline -3`:
  - 095cfb3 PHIEU: THONG-BAO-1 — phieu (chat ban 44, 01.12)
  - 00ce143 Merge pull request #124 from pos-tuquyduong/viec/GON-MENU-1
  - d11f633 GON-MENU-1: chat ban 44 soat lan cuoi, HEAD DA KIEM 974b29d7

## Bước 2–3 — đọc + kế hoạch
- Phiếu ghi "Chờ duyệt kế hoạch" → viết `ke_hoach.md`, commit, push, DỪNG.
- Kế hoạch: `viec/THONG-BAO-1/ke_hoach.md` (có mục Câu hỏi cho chủ quán / chat).

## Câu hỏi
Xem `ke_hoach.md` mục "Câu hỏi cần trả lời trước khi làm" (Q1–Q4).

## Phát hiện
- PH1: Hợp đồng "Đã hẹn" bản chốt của THONG-BAO-1 (phiếu ghi PR #125) KHÔNG có trong nhánh này — `HOP_DONG_API_KH.md` mục "Đã hẹn"
  (dòng 424–437) chưa có `thiet-bi`; thư mục `claude/` (thư iOS, thư POS, cầu nối hàm 9–10) cũng không có trong kho. Máy không đọc được
  PR #125 (người gác chặn `gh`, `git ls-remote`). → Q1.
- PH2: Thẻ Cài đặt "📱 App khách hàng" vẽ ở `client/src/pages/CaiDat/AppKhachHang.jsx` (Settings.jsx:1846–1847 chỉ gọi nó) — file đó
  KHÔNG trong Phạm vi. → Q2.
- PH3: Giỏ không cần pha chế (chỉ thẻ / nạp) tự `xong` lúc đã thu (INSERT donApp.js:358-359 với giá trị chọn ở :390, không qua doiTienTrinh) → không có tin "sẵn sàng".
  Đúng ý (không có gì để lấy), ghi lại để chat biết.
- PH4: Đường xoá khách của quầy `server/routes/registrations.js:36` (ngoài Phạm vi) sẽ để lại dòng `tb_thiet_bi` mồ côi — chat nối cùng XOA-TK-1 lúc gộp.
