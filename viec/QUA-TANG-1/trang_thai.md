# QUA-TANG-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
- HEAD 7ab8ad2 · FETCH_HEAD 7ab8ad2 (bằng nhau → không kéo)
- git log --oneline -3:
  - 7ab8ad2 PHIEU: QUA-TANG-1 — chat ban 46 soan theo DUYET_TRUOC_10122026 (chu quan 03.12) — mo som theo chu quan 04.12 18:54
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827

## Bước 2–3 — đọc + kế hoạch
- Phiếu "Chờ duyệt kế hoạch" → viết `ke_hoach.md` rồi DỪNG (chưa viết bài thử, chưa sửa code).
- Số bước 056 còn trống (thư mục nang_cap có 050, 059; không có 051–058).

## Câu hỏi
Chi tiết + đề xuất ở `ke_hoach.md` mục 6. Tóm tắt:
- Q1 Phạm vi: thêm `server/utils/giuCho.js` + `server/routes/thanh-toan.js` (mỗi file 1 dòng) — đề xuất thêm.
- Q2 Tiền: phần chênh thẻ khuyến mãi khi nhập vào ngăn thưởng nạp (như gói nạp) — đề xuất vậy.
- Q3 Trần KM: thẻ KM bắt buộc có khách; tháng lịch giờ VN, theo người mua, thẻ huỷ không tính; chưa cài = 0 (không bán thẻ KM) — đề xuất vậy.
- Q4 In: hộp in trình duyệt (mẫu M5) + in lại ở Hồ sơ khách / Lịch sử đơn khi chưa nhập — đề xuất; chờ chủ quán chọn (phiếu ghi phải hỏi).
- Q5 Mã lỗi nhập thẻ đã huỷ: 409 GIFT_DA_HUY — đề xuất.
- Q6 Ngân sách ~780 dòng code (phiếu ~450) — đề xuất giữ một phiếu.
- Q7 Ca 403 thay bằng "A gửi SĐT của B → vẫn chỉ thấy thẻ của A" (không có cửa theo id thẻ) — đề xuất.
- Q8 Đơn mua gift không huỷ / xoá / hoàn / sự cố (như đơn nạp) — đề xuất.

## Phát hiện
- Phiếu C2 ghi thứ tự trừ ví "quà → thưởng → tiền nạp"; code (`server/routes/wallets.js` ghiVi) trừ quà trước rồi chia nạp / thưởng theo tỷ lệ. Không sửa.
- `server/routes/damages.js:18` `LOI_DON_NAP` — đơn gift card báo sự cố sẽ nhận câu "Đơn nạp tiền không xử lý sự cố…" (vẫn chặn đúng, chỉ chữ lệch). Ngoài Phạm vi, không sửa.

## Soát kế hoạch
- Agent chỉ đọc soát 4 câu: không có file ngoài Phạm vi chưa hỏi; không có cách ngắn hơn đáng kể; 6 ca hở + 7 đường song song → đã nhận vào `ke_hoach.md` mục 8.

## Dừng
- Phiếu "Chờ duyệt kế hoạch" → dừng sau bước 3. Chưa viết bài thử, chưa sửa code.

## Bộ kiểm (Stop hook)
- Lần đầu ĐỎ 3 bài (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) vì kho NÔNG: `git log cbbb809..HEAD` → bad revision. Không do việc này (chỉ đổi file `viec/QUA-TANG-1/`).
- Xử lý theo /lam-viec bước 1.3: `git fetch -q --unshallow origin viec/QUA-TANG-1` (chỉ tải lịch sử) → `npm test`: PASS 165 · FAIL 0 · CẢNH BÁO 1
  (cảnh báo cũ: route GET có lệnh ghi ở `server/routes/packages.js:196` — file không đụng).
