# LAM-TRON-1b — trạng thái

## Bước 1 — bản chụp git (17.12.2026, phiên đầu)
- Nhánh `viec/LAM-TRON-1b`, cây sạch. `git fetch origin viec/LAM-TRON-1b` → HEAD `b088728` = FETCH_HEAD `b088728` (không kéo).
  ```
  b088728 PHIEU: LAM-TRON-1b — nhập mã 8 số trên bill vào App: điểm × hệ số + tiền thừa vào ví (chờ duyệt kế hoạch)
  62fefec Merge pull request #242 from pos-tuquyduong/viec/LAM-TRON-1
  cadedff LAM-TRON-1: chat ghi việc gộp main + HEAD ĐÃ KIỂM
  ```

## Bước 2–3
- Đã đọc phiếu, CLAUDE.md, KHUON_LOI.md, kế hoạch + trạng thái LAM-TRON-1 (1a), và code thật (bảng file:dòng ở `ke_hoach.md` mục 1).
- Phiếu "CHỜ DUYỆT KẾ HOẠCH" → viết `ke_hoach.md`, nhờ agent phụ chỉ đọc soát, commit, push, DỪNG. Chưa viết bài thử, chưa sửa code.

## Câu hỏi
- Các câu X1–X11 ở `ke_hoach.md` mục 10 (X11 xin thêm `client/src/pages/Customers.jsx` vào Phạm vi) (mỗi câu có đề xuất). Trả lời "duyệt theo đề xuất" là đủ; khác thì ghi số câu + ý bạn.

## Phát hiện
- Project doc `claude/TRA_LOI_APPKH_GUI_POS_16122026.md` (7 đề nghị App KH, phiếu dẫn) KHÔNG có trong kho — máy chưa đọc được; kế hoạch theo chữ phiếu.
  Tên trường 429: phiếu ghi `thu_lai_sau`; hợp đồng đang có `thu_lai_sau_giay` (`POST /don`, `server/utils/donApp.js:365`) → câu X1.
- `server/utils/doiSoat.js:219–222`: tiền thừa `cho` đếm "còn hạn" khi `created_at + hạn > bây giờ`, còn cửa nhận mã (`signup-codes.js` `daQua > hanGio`) và bill
  (`hoaDon.js` `gioDaQua <= hanGio`) cho nhận ĐÚNG giây hết hạn → ở đúng giây đó Đối soát báo "hết hạn" mà khách vẫn nhận được. Kế hoạch gom về MỘT vị từ (mục 6).
- `server/utils/doiSoat.js:219–222`: khối làm tròn không lọc `status` cho `cho` / hết hạn — đơn vãng lai `cho` bị DUYỆT HOÀN (`refunds.js`, đơn → `refunded`) vẫn đếm
  "chờ nhận" rồi "hết hạn" (cửa nhận mã từ chối đơn hoàn). Thuộc 1a (duyệt hoàn); ghi lại, kế hoạch hỏi chủ quán ở X9 có sửa luôn trong 1b không.
- `client/src/pages/Customers.jsx:185` (ngoài Phạm vi): ô "mã bill" khi quầy thêm khách gọi `/signup-codes/claim` — sau khi tắt ưu đãi khách mới (X4) gõ mã
  luôn báo `UU_DAI_DANG_TAT` (khách vẫn lưu) → câu X11.
- Soát kế hoạch (agent phụ chỉ đọc): 2 NẶNG (phép D1 Đối soát báo oan; cột SĐT mới thiếu ở ẩn danh xoá tài khoản) + 8 VỪA / NHẸ — đã sửa vào `ke_hoach.md` mục 12.
- `server/utils/voucherCode.js` `generateVoucherCode` dùng `Math.random` (không an toàn để làm mã nhận tiền) — 1b không dùng nó cho mã bill nữa (mã mới qua
  `crypto.randomInt`); voucher giữ nguyên (ngoài việc).
