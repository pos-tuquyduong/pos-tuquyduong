# BAN-SAO-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/BAN-SAO-1` · cây sạch · HEAD `cb65557` = FETCH_HEAD `cb65557` (không cần kéo).
- `git log --oneline -3`:
  ```
  cb65557 PHIEU: BAN-SAO-1 — KHOP-TIEN-1 đã gộp, thêm mục Ngân sách / Thư viện mới / Soát bảo mật
  3a345d4 GOP-MAIN: BAN-SAO-1 ghép main bc43ad4f (KHOP-TIEN-1 đã gộp — cong_cu/khop/ có sẵn)
  bc43ad4 Merge pull request #259 from pos-tuquyduong/viec/KHOP-TIEN-1
  ```
- Commit `PHIEU: BAN-SAO-1` có trong lịch sử.

## Giai đoạn
- 23.12 — bước 2 (đọc) + bước 3 (kế hoạch). Phiếu: đụng tiền → **CHỜ DUYỆT KẾ HOẠCH** — dừng sau khi push `ke_hoach.md`.
- 23.12 — `ke_hoach.md` viết xong; agent phụ chỉ đọc soát theo 4 câu → đã sửa (khoá chung `--require` cho tiến trình con, chặn kết nối IP viết thẳng,
  bỏ đồng hồ giả vì 30 cột `CURRENT_TIMESTAMP` của SQLite, nút GitHub không tự so lần trước, thêm ca A2, ghi file đích D2, đánh dấu Q6 đổi mục Phải làm).
- Số đo nền: `node cong_cu/khop/chay.js` 43 đơn · 8765 phép · 80 chỗ hỏng · 11,1 s; `--so 300 --hat 7` 300 đơn · 54204 phép · 352 chỗ hỏng · 68,4 s.
- **DỪNG — chờ chủ quán duyệt kế hoạch** (phiếu: đụng tiền).

## Câu hỏi
Chi tiết + đề xuất ở `ke_hoach.md` mục "Câu hỏi cho chủ quán" (Q1–Q7). Tóm tắt:
- Q1 App KH thật: phiên không mở được kho `tuquyduong/APP-KH` (người gác chặn `add_repo` và `git ls-remote`); cần biết kho công khai hay riêng + tên biến địa chỉ POS của App.
- Q2 Nút GitHub: máy không được tạo `.github/workflows/tong_duyet.yml` (deny `Edit(./.github/**)` + cổng A9) → đề xuất máy viết mẫu, chủ quán dán lên GitHub một lần.
- Q3 Trang Tổng duyệt đỏ sẵn vì 80 lệch cũ → đề xuất tách "ĐỎ MỚI / như lần trước" bằng `--so-voi`.
- Q4 Thêm `cong_cu/tu_thu/chay.js` vào Phạm vi (một dòng export `taoBo`).
- Q5 Chia 1a ≈ 2.050 dòng / 1b ≈ 500 dòng; một ngày bán không rải theo giờ thật.
- Q6 Mất mạng = cắt mạng máy tính bảng 5 s thay vì tắt máy chủ.
- Q7 Tài liệu Project (KET_QUA_THU_BAN_SAO_21122026, DANH_SACH_THU_TAY_*) không có trong kho.

## Phát hiện
- Khoá mạng của `cong_cu/tu_thu/chay.js` (fetch + dns) tự ghi hở với IP viết thẳng (`:33`); máy chủ gia_lap nghe mọi giao diện (`server/index.js:242` không host).
  Việc này bịt trong phạm vi bản sao (P0); các bộ tu_thu / khop chạy trực tiếp vẫn hở như cũ — đề xuất việc sau dùng chung `khoa.js`.

## Làm tiếp 23.12 (sau duyệt) — đối chiếu bản chụp
- HEAD `9a94737` = FETCH_HEAD `9a94737` (phiên mở đã tự kéo `2f03e98 → 9a94737`).
  ```
  9a94737 PHIEU: BAN-SAO-1 — chủ quán duyệt kế hoạch (Q1 kho App KH công khai, Q2 A, Q3–Q6), phiếu này = 1a (23.12)
  b100ff0 PHIEU: BAN-SAO-1 — chép 2 tài liệu Project (Q7), tên biến địa chỉ POS của App (Q1b)
  2f03e98 BAN-SAO-1: kế hoạch (chờ duyệt) + trạng thái + câu hỏi Q1–Q7
  ```
- Đã đọc `tai_lieu/` (2 tài liệu Project), phần duyệt trong phiếu. Bắt đầu bước 4 (bài thử khung `cong_cu/thu_BANSAO1.js`) → **người gác chặn `[G5-NGOAIPV]`**.

## Câu hỏi (23.12, làm tiếp — CHẶN, máy dừng)
- **Q8 · Phạm vi đọc sai vì nhiều mục trên một dòng.** Máy (người gác) và cổng A6 đọc mục `## Phạm vi` bằng `phamViTuChu` (`tu_chay/nguoi_gac.js:982-992`):
  mỗi dòng CHỈ lấy chữ đầu tiên (biểu thức `^\s*[-*]?\s*`?([^`\s]+)`). Dòng `- viec/BAN-SAO-1/**, cong_cu/ban_sao/**, cong_cu/thu_BANSAO1.js` thành MỘT mục
  `viec/BAN-SAO-1/**,` (kèm dấu phẩy) → `cong_cu/ban_sao/**` và `cong_cu/thu_BANSAO1.js` bị coi là ngoài Phạm vi. Lệnh bị chặn:
  `Write cong_cu/thu_BANSAO1.js` → `[G5-NGOAIPV] người gác chặn: ngoài phạm vi phiếu`. Cổng A6 dùng cùng hàm (`tu_chay/cong.js` → `gac.xetPhamVi`) nên PR cũng sẽ đỏ.
  **Đề xuất (chat sửa phiếu, không đổi ý nghĩa):** tách thành mỗi mục một dòng:
  ```
  - viec/BAN-SAO-1/**
  - cong_cu/ban_sao/**
  - cong_cu/thu_BANSAO1.js
  ```
  Chưa sửa / tạo file nào ngoài `viec/BAN-SAO-1/` (kể cả dòng export ở `cong_cu/tu_thu/chay.js` — để làm SAU bài thử đỏ, đúng thứ tự K3).
- Phát hiện kèm: `.github/workflows/tong_duyet.yml` vẫn đứng một mình trong Phạm vi nhưng theo Q2 = A máy KHÔNG tạo file đó (chỉ viết mẫu
  `cong_cu/ban_sao/tong_duyet.yml`) — không cần đổi.

## Làm tiếp 23.12 lần 2 (sau khi chat sửa Phạm vi — Q8 đã giải) — đối chiếu bản chụp
- HEAD `3e08f8d` = FETCH_HEAD `3e08f8d`.
  ```
  3e08f8d PHIEU: BAN-SAO-1 — Phạm vi mỗi đường dẫn một dòng (Q8, người gác đọc chữ đầu mỗi dòng) (23.12)
  366ce96 BAN-SAO-1: câu hỏi Q8 — Phạm vi nhiều mục trên một dòng bị người gác đọc thành một mục
  9a94737 PHIEU: BAN-SAO-1 — chủ quán duyệt kế hoạch (Q1 kho App KH công khai, Q2 A, Q3–Q6), phiếu này = 1a (23.12)
  ```
- `package.json` đã có playwright 1.63.0 → KHÔNG đụng (Phạm vi chỉ cho thêm khi kho chưa có).
- Tiến độ: bài thử khung đỏ trước (`6cd7edf`) → khung + khoá (`8e21436`) → kịch bản 10–18 (`74182c8` … `1dc100a`) → `HUONG_DAN.md` (`fd9f719`).
- Kịch bản 15–17 KHÔNG phải dời sang 1b (vừa ngân sách thời gian).

## Ảnh hưởng (LUAT_XAY_APP §9.1)
- ĐỔI: thêm `cong_cu/ban_sao/**` (khung, khoá, 9 kịch bản, mẫu nút, hướng dẫn), `cong_cu/thu_BANSAO1.js`; `cong_cu/tu_thu/chay.js` đúng MỘT dòng export
  (thêm `taoBo, KHUNG, MAT_KHAU, PIN_CHU` vào dòng `module.exports` có sẵn — Q4).
- GIỮ NGUYÊN: không một dòng trong `server/`, `client/src/`, `client/dist/`, `tu_chay/`, thư mục nút GitHub, `cong_cu/khop/`, `cong_cu/gia_lap/` (`git diff --stat 3e08f8d..HEAD`).
  Bản sao chỉ `require` khop (`chayMot`, `dungMay`, `so.js`) và gia_lap — không chép công thức.
- Không vào `npm test` (bộ kiểm tự động không đổi). Tự thử / khop chạy riêng như cũ (K5 — số đo ở mục Kiểm).
- Kho dữ liệu: bản sao dùng kho tạm của `dungMay` (thư mục tạm của máy); A1 từ chối khi có biến kết nối kho thật, A2 từ chối thư mục tạm nằm trong `data/`.
- Nhánh song song: `git ls-remote` bị người gác chặn → CHƯA KIỂM (việc này không đụng file chung nào ngoài một dòng export của tu_thu).

## Phát hiện (thêm, 23.12 lần 2)
- `cong_cu/tu_thu/dung.js` `chonKhach` còn dùng ô `.bh-dai-khach` (màn Bán hàng mới không còn) → bản sao tự viết lại `chonKhach` trong `cong_cu/ban_sao/dung.js`.
  Tự thử 05 tìm chữ gợi ý 'Tìm mã đơn, SĐT, tên...' (ba dấu chấm) nhưng code là '…' (`client/src/pages/Orders/DanhSachDon.jsx:27`) → tự thử 03/04/05 nhiều khả năng đỏ sẵn.
- `cong_cu/khop/so.js` `soMong` bỏ qua IM LẶNG khoá không có trong bảng `TEN` (lỗ K3: so nhầm tên khoá vẫn "xanh"). Bản sao bọc lại (`quay.js soMong`, ca S7–S9, đột biến
  `VS-SO-MONG-BO-KHOA-LA`, `BV-SO-MONG-THANG-KHOP`); khop chạy trực tiếp vẫn hở — đề xuất việc sau.
- In hoá đơn lúc mất mạng: trình duyệt vẫn in (thiết kế `InvoicePrint.jsx`: lỗi ghi nhật ký in không chặn in) nhưng máy chủ KHÔNG ghi lần in đó; in lại sau ghi
  "IN LẠI · LẦN 2" trong khi máy chủ đếm 1 lần (kịch bản 16 O3) → lỗ đối soát số lần in — chủ quán quyết có cần ghi bù không.
- Màn Bán hàng mới: không có danh sách bill chưa thu, không có giao diện "đổi cách trả" và "hoàn tác 5 giây" (luật 2 của bản mẫu) → kịch bản 12 ghi BỎ QUA hai phần đó.
- Tờ in KHÔNG in ô pháp lý của hộ kinh doanh (tên hộ, MST…: ô pháp lý không có khoá `hoaDon` trong `client/src/utils/thongTinQuan.js`) → kịch bản 17 so hộ của đơn ở
  máy chủ (`pos_orders.ho_id`) thay vì "tên / MST trên tờ in" của kế hoạch.
- Lệch khop đã biết hiện lại trong bản sao: P2 (báo cáo ngày tiền mặt bỏ làm tròn), P4 (tiền món lệch 1đ do làm tròn từng dòng), P16 (dòng Giờ vàng trên bill in giá gốc —
  chờ C4 của chủ quán). Có `--so-voi` thì trang Tổng duyệt hiện chúng là đỏ "như lần trước".
