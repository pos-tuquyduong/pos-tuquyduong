# HOAN-TIEN-2b — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/HOAN-TIEN-2b` · cây sạch · `git fetch origin viec/HOAN-TIEN-2b` → HEAD `2982b03` = FETCH_HEAD `2982b03` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  2982b03 PHIEU: HOAN-TIEN-2b — màn quầy hoàn tiền (chờ duyệt kế hoạch)
  d37c83d Merge pull request #245 from pos-tuquyduong/viec/LAM-TRON-1b
  4ce2343 PHIEU: LAM-TRON-1b — chat ghi đúng tên kich_ban.js + thu_P20.js vào Phạm vi (S7)
  ```
- Có commit `PHIEU: HOAN-TIEN-2b` (2982b03).

## Tiến độ
- 18.12 · Bước 2 (đọc) xong · bước 3 kế hoạch `ke_hoach.md` viết xong · agent phụ chỉ đọc soát 4 câu: 2 lỗi cao (thiếu gắn `id` đơn → nút không bao giờ hiện;
  B7/B8 xanh oan) + 4 trung bình + 1 thấp — đã sửa kế hoạch, ghi ở `ke_hoach.md` mục 9.
- Phiếu **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG. Chưa viết bài thử, chưa sửa code.

## Câu hỏi
Hai câu ở `ke_hoach.md` mục 8, mỗi câu có đề xuất của máy:
- **Q1** thêm `client/src/pages/Reports.jsx` vào Phạm vi — BẮT BUỘC: luật Q13 (2a) đòi màn Báo cáo / Hôm nay trừ hoàn theo ngày hoàn; không có file này NT8 không đạt.
- **Q2** ai thấy nút "Gắn ảnh biên lai" / "Xem ảnh" — đề xuất C: máy chủ thêm cờ `duoc_anh` bằng chính vị từ `duocAnh` (~2 dòng `server/hoan/duLieu.js`, chạm Cấm
  "không đổi máy chủ 2a ngoài trả `hoan`" nên phải hỏi); không cho thì hiện nút cho mọi người, máy chủ 403 thì báo lời.

## Phát hiện
- `ban_mau_pos/` hiện có 382 phép (CLAUDE.md §3 / §9 còn ghi 186 — số cũ).
- Kế hoạch 2a (`viec/HOAN-TIEN-2/ke_hoach.md` dòng 54) hứa "người xin thấy kết quả trên máy mình (khuôn ket_qua của huỷ)": `tomTat.ket_qua`
  (`server/viec/duLieu.js` hàm `tomTat`) chỉ đọc loại `huy_hoan_ngoai_may` — yêu cầu hoàn đã duyệt / từ chối KHÔNG báo về máy người xin. Phiếu 2b không có
  mục này; người xin xem được ở chi tiết đơn (danh sách khoản đã hoàn). Không sửa trong phiếu này.
- Phiếu NT5 "đi hàng đợi in như mọi tờ" lệch Q6 đã duyệt của 2a ("in trình duyệt 80 mm"; máy chủ 2a không xếp phiếu chi vào Trạm in) → làm theo Q6, không hỏi lại.
- `GET /hoan/don/:id` không báo đơn đang có yêu cầu hoàn chờ duyệt (nhân viên điền hộp xong mới gặp 409 `DANG_CHO_DUYET`) và đơn trả hết bằng ví cho `tran` 0
  mà `khong_hoan` null (không có lời giải thích) — sửa máy chủ là Cấm của phiếu này.
- Danh sách đơn không có dấu "đã hoàn một phần" (ngoài NT).
- `client/src/pages/Orders.jsx` 966 dòng (> 500, LUAT §3) — phần mới đặt ở file riêng, Orders.jsx chỉ thêm chỗ nối.
