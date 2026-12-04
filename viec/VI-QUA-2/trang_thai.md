# VI-QUA-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- `git branch --show-current` → viec/VI-QUA-2; `git status --short` sạch.
- HEAD `7086f19` · FETCH_HEAD `7086f19` (bằng nhau — không kéo).
- `git log --oneline -3`:
  - 7086f19 PHIEU: VI-QUA-2 — tra_qua_chao_mung cho App (thu App KH 04.12 muc 1.1) — chat ban 46
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827

## Bước 3 — kế hoạch
`ke_hoach.md` xong, đã qua agent phụ chỉ đọc (4 câu) — các điểm nó nêu đã bổ sung ở mục 5b.
Phiếu dặn **Chờ duyệt kế hoạch** → DỪNG ở đây, chưa viết bài thử, chưa sửa code.

## Sự cố
- Stop hook báo `npm test` đỏ 3 bài (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2): kho nông, thiếu commit cũ (`cbbb809` không có). Đã
  `git fetch -q --unshallow origin viec/VI-QUA-2` (chỉ tải lịch sử) → `npm test`: PASS 165 · FAIL 0 · CẢNH BÁO 1 (có từ trước: packages.js:196 route GET
  có lệnh ghi — ngoài Phạm vi, không đụng). Bài học ứng viên: bộ kiểm đỏ vì kho nông nên báo "kho nông — unshallow" thay vì lỗi git trần.

## Câu hỏi (chờ chat duyệt — chi tiết ở ke_hoach.md mục 5 / 5b)
- Q1 Thêm `server/routes/wallets.js` vào Phạm vi (1 dòng: `ghiVi` gọi `quaKhiTru` chung với báo giá)? Đề xuất: có. Không → phương án B (trong Phạm vi).
- Q2 A4 ghi "403" nhưng code trả 404 `KHONG_THAY_DON` có chủ ý (routes/kh/index.js:364). Đề xuất: giữ 404.
- Q3 Ví không đủ trả cả đơn → báo phần quà `vi_qr` sẽ giữ. Đề xuất: đúng vậy.
- Q4 Đơn quầy có ví mẹ: `qua_amount` gộp quà ví mẹ. Đề xuất: trả đúng cột như phiếu, ghi Phát hiện.
