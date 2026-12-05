# GIOI-THIEU-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- Nhánh: `viec/GIOI-THIEU-1`; `git status --short` rỗng (cây sạch).
- HEAD `530cc74` · FETCH_HEAD `530cc74` — bằng nhau (`merge-base --is-ancestor FETCH_HEAD HEAD` = 0), không kéo.
- `git log --oneline -3`:
  - 530cc74 PHIEU: GIOI-THIEU-1 — chat ban 46 soan theo DUYET_TRUOC_10122026 (chu quan 03.12) — mo som theo chu quan 04.12 18:54
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827

## Bước 2 — đã đọc
Phiếu; CLAUDE.md; KHUON_LOI.md; LUAT_XAY_APP.md; QUYET_DINH_CHU_QUAN.md (10.11, 11.11 c, 12–14.11 VOUCHER-2); code thật — file:dòng ghi ở
`ke_hoach.md` mục 0. Phiếu nhắc `claude/DUYET_TRUOC_10122026.md` — file này KHÔNG có trong kho (`find . -name "DUYET_TRUOC*"` rỗng); khung lấy từ phiếu +
QUYET_DINH 10.11.

## Bước 3 — kế hoạch
- `ke_hoach.md` viết xong; agent phụ soát 4 câu (kết quả ở `ke_hoach.md` mục 9).
- Phiếu "Chờ duyệt kế hoạch" → commit, push, DỪNG ở bước 3. Câu hỏi cho chủ quán ở `ke_hoach.md` mục 8 (chép xuống dưới).

## Câu hỏi
Xem `ke_hoach.md` mục 8 (Q1–Q4) — mỗi câu đã có đề xuất của máy; chat / chủ quán chỉ cần xác nhận hoặc đổi.

## Sự cố sau bước 3 — bộ kiểm đỏ vì kho nông (04.12)
- Stop hook báo `npm test` đỏ 3 phép (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) — nguyên nhân: kho mở dạng nông (`git rev-parse --is-shallow-repository` = true),
  thiếu commit cũ (`fatal: bad revision 'cbbb809..HEAD'`). Không do việc này (chỉ đổi `viec/GIOI-THIEU-1/`).
- Xử lý theo bước 1.3: `git fetch -q --unshallow origin viec/GIOI-THIEU-1` → kho đủ lịch sử → `npm test`: PASS 165 · FAIL 0 · CẢNH BÁO 1.

## Phiên 05.12 — lệnh "GIOI-THIEU-1 tiep" (máy chủ trước, giao diện chờ mẫu)
### Bước 1 (phiên tiếp)
- Hook mở phiên kéo `ccd113b2 → ea3f0db1`; HEAD `ea3f0db1` · FETCH_HEAD `ea3f0db1` — bằng nhau; kho không nông.
- `git log --oneline -3`: ea3f0db1 PHIEU (chat bàn 46 duyệt kế hoạch) · ccd113b2 sự cố kho nông · ac65d591 kế hoạch.
- Duyệt (phieu.md cuối): Q1 đơn đầu = có tiền thật > 0, đơn chỉ nạp / chỉ thẻ không tính → máy dùng vị từ "có ít nhất một dòng món `product_id > 0`"
  thay cho "không phải đơn nạp" (phủ cả chỉ nạp lẫn chỉ thẻ). Q2–Q4 như đề xuất. Giao diện 4a/4b/4c CHỜ dòng `MẪU ĐÃ DUYỆT: GIOI-THIEU-1`.
