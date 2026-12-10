# VOUCHER-3 — trạng thái

## Bước 1 — đối chiếu bản chụp (08.12.2026)
- Nhánh `viec/VOUCHER-3`, cây sạch (hook mở phiên: "đã có đủ commit của origin — không kéo").
- `git fetch origin viec/VOUCHER-3`: HEAD `415b290` · FETCH_HEAD `415b290` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  415b290 PHIEU: VOUCHER-3 — chờ duyệt kế hoạch
  f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
  5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
  ```
- Có commit `PHIEU: VOUCHER-3`. Mốc cổng (chủ quán giao): `node tu_chay/cong.js chay . f17fa62e HEAD viec/VOUCHER-3` (= main, đúng đề xuất ý (8)).

## Bước 2–3 — đọc code, kế hoạch
- Đã đọc: phiếu, `TIEN_DO_POS.json:1592-1599` (mục VOUCHER-3 có 8 ý — phiếu nêu (1)–(6) "và các ý tiếp theo"), báo cáo + Phát hiện của
  `viec/VOUCHER-2/trang_thai.md` (14.11 lần 3, 15.11), code thật (số dòng trong `ke_hoach.md` §1).
- Kế hoạch: `viec/VOUCHER-3/ke_hoach.md`. Việc TIỀN → **DỪNG chờ chủ quán duyệt** (phiếu: CHỜ DUYỆT KẾ HOẠCH).

## Câu hỏi
Xem `ke_hoach.md` §9 — bốn câu (Q1–Q4), mỗi câu có đề xuất của máy.

## Soát kế hoạch (agent phụ chỉ đọc, 08.12)
- Câu 1 (ngoài Phạm vi): ĐẠT — mọi file kế hoạch sửa nằm trong Phạm vi; ý (8) đã loại.
- Câu 2 (ngắn hơn): (5) bỏ khoá món từ orders.js, dùng "chữ ký" dòng trong uuDai.js — ĐÃ NHẬN; (5) "xử lý sau" theo thứ tự tính (tiền trước, %
  sau) — ĐÃ GHI + ca V3-5c; (6) tinhVoucher phải trả `co_so[]` — ĐÃ TÍNH vào ngân sách; (1) bỏ phần quầy — KHÔNG nhận (số cứng phía quầy), ghi lý do.
- Câu 3 (ca thiếu): thêm dòng (7), dòng hợp đồng + thư App KH (số hợp đồng = "kế tiếp lúc gộp", không cố định v45), V3-5d App; ràng buộc đọc hằng
  lúc gọi cho V3-1a; regex `\d{1,2}` của settings.js — ĐÃ SỬA kế hoạch.
- Câu 4 (đường sót): `voucherCode.js:117` → :118 (sửa); `026_voucher.js:51`, `ban_mau_pos.html:327` (Phát hiện); nguồn lệch `traLuotMa`
  (`tienDaTra.js:70-76`), mã chung không giữ trong phiên CK, `doiQua.js` — ghi Phát hiện; `donApp.js:283/292` App giấu voucher 0đ mà vẫn tiêu —
  ĐÃ THÊM; chốt phiên báo 400 sau khi khách đã chuyển tiền — đổi thành MỀM, đưa vào Q1.

## Dừng (08.12) — chờ chủ quán duyệt kế hoạch + trả lời Q1–Q4 (`ke_hoach.md` §9)

## Phiên 10.12 (tiep) — bước 1
- Hook mở phiên kéo `89b96f8 → 6b8c04c`. Nhánh `viec/VOUCHER-3`, cây sạch. HEAD `6b8c04c` · FETCH_HEAD `6b8c04c` — bằng nhau.
  ```
  6b8c04c PHIEU: VOUCHER-3 — chủ quán trả lời bổ sung 10.12 16:26
  89b96f8 VOUCHER-3: ke hoach sau soat (chu ky dong, 0d o chot phien MEM, so hop dong ke tiep) - DUNG cho duyet
  df9ff9d VOUCHER-3: ke hoach + trang thai buoc 1-3 (cho soat ke hoach, cho chu quan duyet)
  ```
- Chủ quán trả lời (phiếu cuối): Q2, Q4 đồng ý; Q1 + Q3 đổi (mờ, không cho chọn, lý do ngay dưới). Kế hoạch sửa ở `ke_hoach.md` §10, làm luôn.
