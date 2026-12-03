# P17 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/P17` · cây sạch · `git fetch origin viec/P17` → HEAD `eacfe98` = FETCH_HEAD `eacfe98` (bằng nhau, không kéo).
- Chủ quán nhắn giữa phiên "git pull rồi đọc lại phieu.md": fetch lại → vẫn `eacfe98` = `eacfe98`. Phiếu đã đọc là bản có mục "Máy in"
  (`eacfe98`) và B4b "In lại bất kỳ lúc nào" (`4460294`).
- `git log --oneline -3`:
  - eacfe98 PHIEU: P17 — ghi mau may in se mua (XP-Q80BS + Q361U USB+LAN, ve T6 04), ke hoach khong cho may — chu quan 03.12 15:11 — chat ban 45
  - 4460294 PHIEU: P17 — them B4b in lai bat ky don (in loi / in sai / ket / het giay), nhan vien tu thao tac — chu quan 03.12 15:04 — chat ban 45
  - f26c54e PHIEU: P17 — tram in Windows: in thang bill + tem, hang doi, tam dung in don App (Opus, cho duyet ke hoach) — chu quan duyet mau 03.12 14:40 — chat ban 45

- Kho mở ở dạng nông (`is-shallow-repository` = true): bộ kiểm báo đỏ ở thu_BH2 (`bad revision cbbb809`), thu_SAOLUUDEM1, thu_NDAPI1 vì thiếu
  lịch sử commit — không do file của P17. Đã `git fetch -q --unshallow origin viec/P17` (chỉ tải thêm lịch sử, không đổi file), HEAD vẫn `eacfe98`.

## Bước đang làm
Bước 3 — kế hoạch `viec/P17/ke_hoach.md` viết xong. Phiếu dặn **Chờ duyệt kế hoạch** → commit, push, DỪNG.

## Câu hỏi
Xem `ke_hoach.md` mục "## Câu hỏi cho chủ quán / chat duyệt" (Q1–Q5). Chưa có trả lời thì chưa viết code.

## Phát hiện
- Bước nâng cấp trên nhánh này dừng ở 049 (`server/nang_cap/`: 045, 049; không có 046–048, 050–058). Phiếu cấp số 059 — `chay.js` chạy
  theo thứ tự tên, không đòi liền số, nên 059 chạy được; chỉ ghi để chat biết các số giữa có thể nằm ở nhánh khác.
- `POST /api/pos/settings/invoice/log` (settings.js) không kiểm `order_id` có thật, trả `err.message` ra ngoài (LUAT §4 "không trả lỗi nội bộ").
  Có từ trước, không thuộc P17 — chỉ ghi.
