# HUY-LIEN-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/HUY-LIEN-2 · cây sạch
- HEAD 6483142 · FETCH_HEAD 6483142 (bằng nhau — không kéo)
- git log --oneline -3:
  - 6483142 PHIEU: HUY-LIEN-2 đợt B — hộp Huỷ đơn biết trước cách huỷ đơn giao + Huỷ đã hoàn tiền ngoài máy (chờ duyệt kế hoạch)
  - f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
  - 5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c

## Tiến độ
- Bước 2: đọc phiếu, CLAUDE.md, KHUON_LOI.md, code giaoHang.js / orders.js (huỷ, hoanVi, GET /:id) / donQuay.js / doiSoat.js / donThu.js / pinChuQuan.js /
  HopHuyDon.jsx / Orders.jsx / DoiSoat.jsx / api.js (số dòng ghi trong ke_hoach.md).
- Bước 3: viết ke_hoach.md; agent phụ chỉ đọc soát 4 câu → 9 ý bổ sung, máy kiểm lại từng ý trên code rồi ghép vào mục "Bổ sung sau soát kế hoạch".
- Kho mở từ bản chụp NÔNG: 3 bài chạy thật (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) đỏ vì thiếu commit cũ (cbbb809). Đã `git fetch -q --unshallow origin viec/HUY-LIEN-2`
  (chỉ tải lịch sử, không đổi file) → `npm test`: PASS 205 · FAIL 0 · CẢNH BÁO 1.
- **DỪNG — việc TIỀN, chờ chủ quán duyệt kế hoạch + trả lời 4 câu hỏi (cuối ke_hoach.md).** Chưa sửa code, chưa viết bài thử.

## Câu hỏi
Xem mục "Câu hỏi cho chủ quán" cuối `ke_hoach.md` (4 câu, có đề xuất sẵn): (1) thêm `client/src/components/DoiSoat.jsx` vào Phạm vi · (2) PIN sai giữ mã chung
400 PIN_CHU_QUAN_SAI thay vì 403 · (3) nhánh huỷ chuyến + huỷ đơn có chọn đồ đã pha · (4) ngoại lệ chủ quán so với sổ quyết định 11.11(c).

## Phát hiện
- `server/routes/backup.js:147` nhãn bảng "Hoàn tiền mặt khách lẻ" và chú thích `server/nang_cap/025_huy_don.js:3` sẽ nói thiếu khi sổ có khoản chuyển khoản — ngoài Phạm vi, không sửa.
