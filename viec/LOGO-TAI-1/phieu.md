# LOGO-TAI-1 — Tải logo lên luôn xong hoặc báo lỗi rõ; logo thu nhỏ trước khi gửi

<!-- Phiếu do chat POS bàn 46 soạn 06.12.2026 08:40 (main 03362bc7). Máy: Claude Code · SONNET. Việc thường (lỗi quầy) → chạy thẳng.
     Hiện tượng thật (chủ quán 06.12 08:29): chọn ảnh logo 74 KB ở Cài đặt hoá đơn → KHÔNG lên, máy KHÔNG báo gì.
     CHAT ĐÃ ĐỌC (origin/main 03362bc7):
     - client/src/pages/InvoiceSettings.jsx:369-381 `api.uploadLogo` = `fetch('/api/pos/settings/logo')` trần, KHÔNG thời hạn → treo thì `await` mãi, không vào catch, không báo.
     - InvoiceSettings.jsx:734-788 `handleLogoUpload`: báo lỗi chỉ khi fetch ném; JSON hỏng / treo → im lặng.
     - server/routes/settings.js:245-290 POST /logo: ghi base64 nguyên cỡ (74 KB ảnh → ~100 KB chuỗi) rồi **đọc lại cả dòng** `SELECT value … store_logo` để "verify"
       và trả nguyên base64 về. Đọc dòng store_logo to từ Turso CHÍNH LÀ chỗ đã treo ngày 05.12 (LOGO-CHO-1 chỉ bọc phía ĐỌC ở client, không đụng đường TẢI LÊN).
     Nghi nguyên nhân: ghi xong nhưng câu verify treo (hoặc ghi treo) → yêu cầu không bao giờ trả lời → quầy im. CHƯA ĐO trên production: máy đo trước (A0). -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A0 Đo trước khi sửa (K1): dựng lại trên kho thử với dòng store_logo ~100 KB; ghi vào trang_thai.md đường nào treo / chậm (ghi, đọc lại, hay trả về). Không dựng
  lại được thì ghi CHƯA KIỂM và vẫn làm A1–A3 (chúng đúng dù nguyên nhân nào).
- A1 Quầy THU NHỎ ảnh trước khi gửi: cạnh dài tối đa **400 px** (hằng số có tên), xuất JPEG (PNG nếu ảnh có nền trong suốt), mục tiêu ≤ **40 KB**; vẫn trên 40 KB thì
  giảm chất lượng từng bậc; vẫn không được → báo "Ảnh quá chi tiết, chọn ảnh đơn giản hơn". Ảnh không đọc được (HEIC, hỏng) → báo rõ "Chỉ nhận JPG, PNG, GIF".
  Mẫu hành vi: trang mẫu tab ⑥ câu 3 (khung "Logo").
- A2 Tải lên KHÔNG BAO GIỜ im lặng: đi qua `client/src/utils/api.js` (hết `fetch` trần ở uploadLogo / deleteLogo — bánh cóc hạ nếu số fetch giảm), có thời hạn
  **20 giây** (hằng số có tên). Quá hạn / mạng lỗi / HTTP lỗi / JSON hỏng → hộp báo lỗi lời thường + "Thử lại"; nút tải khoá trong lúc gửi và hiện "Đang tải…".
- A3 Máy chủ POST /logo: giữ kiểm quyền owner/manager + 500 KB + loại ảnh; thêm trần **60 KB** cho ảnh nhận được (ảnh đã thu nhỏ; quá → 413 `code: 'LOGO_QUA_TO'`).
  BỎ việc đọc lại cả dòng: kiểm đã lưu bằng `SELECT length(value)` (hoặc `changes`), KHÔNG trả base64 về — quầy dùng ảnh nó vừa thu nhỏ để hiện + ghi bộ nhớ tạm.
  Lỗi mới theo mẫu `{ error, code }`. Rà K4 DELETE /logo và mọi chỗ đọc `store_logo` ở máy chủ (ghi danh sách vào trang_thai.md; chỗ nào đọc cả dòng mà không cần → ghi Phát hiện, không sửa ngoài Phạm vi).
- A4 Bài thử ĐỎ trên gốc: (a) máy chủ giả không trả lời → quầy báo lỗi trong ≤ hạn (hạn nhỏ qua tham số mặc định, không chờ 20 giây thật); (b) JSON hỏng → báo lỗi;
  (c) POST /logo không đọc lại cột value (đột biến thêm lại câu verify cũ → BẮT); (d) ảnh 61 KB → 413, 59 KB → 200 (ca ngay trên / ngay dưới); (e) nhân viên thường → 403.
  Hàm thu nhỏ: tách thành hàm thuần có bài thử (tỉ lệ, cạnh 400, ảnh nhỏ hơn 400 giữ nguyên cỡ). `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT. Build `client/dist`.
- A5 Thử tay (chủ quán, ≤ 3 thao tác): điện thoại hoặc máy trạm in → Cài đặt hoá đơn → chọn logo 74 KB → trong ≤ 10 giây thấy logo + "Đã tải logo lên"; tải lại trang vẫn còn.

## KHÔNG làm
- Không đổi cách lưu logo sang chỗ khác (vẫn dòng `store_logo`), không đổi bộ nhớ tạm của LOGO-CHO-1, không đổi giao diện ngoài ô logo.

## Phạm vi
- viec/LOGO-TAI-1/**
- client/src/pages/InvoiceSettings.jsx
- client/src/utils/api.js
- client/src/utils/thuNhoAnh.js
- client/dist/**
- server/routes/settings.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~80 dòng code + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không (route giữ nguyên kiểm quyền; bài thử 403 ở A4e)

## Cấm
- KHÔNG gộp, KHÔNG đụng main. KHÔNG xoá logo trên production.
