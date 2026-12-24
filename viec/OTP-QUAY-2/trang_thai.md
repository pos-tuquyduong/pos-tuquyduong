# OTP-QUAY-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (24.12.2026)
- Nhánh: `viec/OTP-QUAY-2`; cây sạch.
- `git fetch origin viec/OTP-QUAY-2` → HEAD `d5f407f` · FETCH_HEAD `d5f407f` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  d5f407f PHIEU: OTP-QUAY-2 — chủ quán chốt 24.12
  28c4dbf Merge pull request #261 from pos-tuquyduong/viec/QUYEN-THEM-1
  27dbb59 QUYEN-THEM-1: trang_thai — ghép main 7b90b33d6, HEAD ĐÃ KIỂM 9e50a7f23
  ```
- Có commit `PHIEU: OTP-QUAY-2` (mốc `d5f407f`).

## Bước 2–3 — đọc + kế hoạch
- Phiếu: việc BẢO MẬT → **chờ duyệt kế hoạch**. Lần chạy này: đọc code + `ke_hoach.md` rồi DỪNG (chưa viết bài thử, chưa sửa code).
- Kế hoạch: `viec/OTP-QUAY-2/ke_hoach.md`.

## Phát hiện
- Người gác chặn `git ls-remote` và `gh` → máy không tự liệt kê được nhánh `viec/*` đang mở (LUAT §9.3). Dựa vào mục "Việc song song" của phiếu; số bước nâng cấp
  (104) và `PHIEN_BAN` (67) chat kiểm trùng lúc gộp.
- Ghi chú cũ "mã quầy không bị giới hạn lượt xin (Q7)" (`server/routes/kh/quay.js:3`, `server/utils/maKhach.js:6,106`) sẽ đổi theo quyết định chủ quán 24.12 — chat ghi vào
  `QUYET_DINH_CHU_QUAN.md` (máy không sửa sổ đó).
- Mã quầy đúng hôm nay cấp token có `xm` → đặt lại mật khẩu / PIN App không cần cái cũ (`routes/kh/index.js:166`, `routes/kh/loi.js` CAN_MAT_KHAU_CU): đúng là lỗ chiếm
  trọn tài khoản chủ quán nêu; việc này bịt ở cửa cấp mã, không đổi luật `xm`.

## Soát kế hoạch (bước 3)
- Agent soát độc lập (chỉ đọc, 4 câu): không ra ngoài Phạm vi; bắt 10+ điểm — đã sửa vào `ke_hoach.md` (đánh dấu ⟵soát): tiêu lượt vượt gộp nhiều lần duyệt
  (thiếu `id = (… LIMIT 1)`), lượt vượt không được mở chặn vai, dòng "bị chặn" ba khoá không đột biến tách được, tin đẩy và hộp tin lệch luật công tắc `tb_bat`,
  báo thừa lần đăng ký đầu, vị từ thiếu dấu sống sót khi dọn mã (mật khẩu App, máy thông báo), `maApp.js` ngoài Phạm vi, tên hàm gửi xin (`guiXin`), các ca thiếu
  (N1l, N2 đo qua hành vi, N2d, N4d, K5-3, N10, N8 so đúng câu, N9 có ý nghĩa).
- Agent rà bài thử cũ: 13 bài gọi `cap-ma`; 6 bài phải sửa (bảng mục 11 kế hoạch).

## Câu hỏi
Việc bảo mật → phiếu dặn **chờ duyệt kế hoạch**. Máy dừng ở đây, chưa viết bài thử / sửa code.
1. **Duyệt kế hoạch** `viec/OTP-QUAY-2/ke_hoach.md` — đặc biệt: (a) định nghĩa "số đã có tài khoản" (mục 1: đã từng đăng nhập App HOẶC có ví / điểm / đơn / gói / thẻ / voucher…;
   hồ sơ vừa "Thêm khách" mà chưa có gì vẫn là số mới); (b) số giới hạn đề xuất **30 mã / người cấp / ngày** và **5 mã / SĐT / ngày** (mục 3); (c) chỉ ghi dòng "bị chặn" khi
   nhân viên cố cấp số đã có tài khoản, không ghi lần chặn vì quá trần (mục 4); (d) báo khách lúc mã được DÙNG, không báo lần đăng ký đầu (mục 6).
2. **Thêm mục `## Bài thử cũ sửa` vào phiếu** cho 5 bài (đổi chỗ lấy mã sang hàm nội bộ / nới một mẫu dò chữ, vẫn xanh trên code gốc — cổng A11):
   `cong_cu/thu_DONGY1.js`, `cong_cu/thu_KHAPI3.js`, `cong_cu/thu_MATKHAU1.js`, `cong_cu/thu_SODIACHI1.js`, `cong_cu/thu_KHQUAY2.js`.
   (`cong_cu/thu_KH1.js` B1 đổi kỳ vọng 6 → 5 lần là bài sửa thường, đỏ trên gốc — không cần mục này.)
3. **Tin đẩy "vừa đăng nhập bằng mã quầy" khi công tắc thông báo quán (`tb_bat`) đang TẮT**: đề xuất của máy = theo công tắc như tin đơn (tắt thì không đẩy; hộp tin cũng
   đang tắt theo công tắc). Phương án khác: tin bảo mật luôn đẩy dù công tắc tắt (chỉ cần quán đã cài khoá APNs / Web Push).
