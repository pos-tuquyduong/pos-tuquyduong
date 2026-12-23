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
- Kho phiên mở dạng NÔNG (thiếu lịch sử): `npm test` đỏ 3 bài đọc `git log` commit cũ (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) — không do việc này;
  `git fetch --unshallow origin viec/BAN-SAO-1` (chỉ tải lịch sử) rồi xanh. `thu_VOUCHER2` A4 đỏ THẤT THƯỜNG 1 lần trong `npm test` (gõ "4", lưu 3); chạy riêng 196/196,
  `npm test` lần sau xanh — đề xuất soi bài đó (gõ ô số khi máy bận).
- Còn sót thư mục tạm `/tmp/dotbien_bansao1_uhsnrh_g` (bản chép đột biến mình dựng tay để soi): chế độ tự động không cho xoá — vô hại, máy mây dọn khi hết phiên.

## Kiểm (23.12, lần 2)
- `node cong_cu/thu_BANSAO1.js` → `BAN-SAO-1: 55 đạt · 0 hỏng`; trên cây gốc `3e08f8d` → `0 đạt · 1 hỏng` (bang_chung_do.txt).
- `npm test` → `ĐẾM (không đoán): PASS 246 · FAIL 0 · CẢNH BÁO 2` (2 cảnh báo cũ: GET ghi ở packages.js, chú thích số dòng ở file khác — không file nào của việc này).
- Không đụng `client/src/` → không phải build; `--day-du` chạy ở bước cổng.
- **Bản sao `--nhanh` (trọn):** `Bản sao: 25 tình huống · 15 đỏ · 269 s` — **4,5 phút, dưới ngưỡng 15 phút**. Kịch bản 10–18: 0 bước hỏng; dòng lệch chỉ là lệch khop đã biết
  (10: 5 · 11: 2 · 12: 2 · 13: 1 · 14: 3 · 18: 1 — P2 / P4 / P16); mọi kịch bản có ảnh ở MỌI bước và có số được so (10: 683 phép · 11: 305 · 12: 598 · 13: 112 · 14: 209 ·
  15: 8 · 16: 8 · 17: 2 · 18: 504).
- **Bản sao `--day-du` (trọn):** `27 tình huống · 17 đỏ · 290 s` (khung điện thoại cho kịch bản 10, một ngày 300 đơn, khop 500 đơn chạy song song).
- K5 — bộ cũ không đổi: khop trong bản sao `43 đơn · 8765 phép · 80 chỗ hỏng` = số nền trước việc (ke_hoach); một ngày 300 đơn hạt 7 `54204 phép · 352 chỗ hỏng` = số nền.
  Tự thử: trực tiếp `ĐẠT 50 / 57 bước`, trên cây gốc `3e08f8d` cũng `50 / 57` (cùng 7 bước đỏ: 03, 04×2, 05×2, 06, 07 — Phát hiện ô chữ cũ), trong bản sao cùng 7 bước đó.
- Lỗi khung tìm ra khi chạy trọn (đã sửa, có đột biến khoá): (1) tiến trình con thừa hưởng biến khoá GIẢ của máy chủ tạm → tự thử từ chối (`c9db40cc`,
  `BV-CON-MOI-TRUONG-GOC`); (2) bước thu tiền hỏng thì số trên màn bị bỏ, và `t.don` của lượt trước có thể bị so nhầm (`7328bd7d`, khoá bằng `DB-LAM-TRON`).

## Đột biến (`python3 viec/BAN-SAO-1/dot_bien.py` trên HEAD `c9db40cc` → `Đột biến BAN-SAO-1: 11/11 BẮT`)
Không đổi `server/` / `client/src/` (A18 không áp). Đột biến KB sửa code tiền THẬT trong bản chép để chứng minh bản sao ĐỎ đúng chỗ (Nghiệm thu N4);
đột biến BAI sửa khoá / khung bản sao, bài `thu_BANSAO1` phải đỏ đúng ca. Đối chứng: mỗi đích chạy HAI lần, cùng tập đỏ nền (10: 24 cặp · 11: 9 · 17+tự thử: 7 ·
18: 6 · một ngày: 552); `thu_BANSAO1` xanh.

| Chỗ canh | Đột biến | Kết quả |
|---|---|---|
| khoá: listen không host → 127.0.0.1 (`khoa.js`) | `BV-KHOA-BO-BOC-LISTEN` | BẮT — ✗ K1 |
| khoá: host lạ → ném | `VS-KHOA-NGHE-MOI-HOST` | BẮT — ✗ K2 listen(0, "0.0.0.0") |
| khoá: chặn kết nối ra ngoài | `BV-KHOA-BO-CHAN-CONNECT` | BẮT — ✗ K3 |
| `soMong` bản sao: khoá ngoài bảng trọng tài → ✗ (`quay.js`) | `VS-SO-MONG-BO-KHOA-LA` | BẮT — ✗ S7 |
| chỉ `quay.js` lấy `soMong` của khop (`dung.js`) | `BV-SO-MONG-THANG-KHOP` | BẮT — ✗ S9 |
| N4a màn khách sai tổng (`server/utils/manKhach.js`) | `DB-MANKHACH-TONG` | BẮT — 11 · ✗ M1 · Còn phải trả · màn khách đang thu 99.580đ · trọng tài 98.580đ |
| N4b bill App sai dòng (`server/utils/dongHoaDon.js`) | `DB-BILL-APP-DONG` | BẮT — 18 · ✗ A1 App · Giảm hạng · … · bill trong App 98.580đ · trọng tài 7.420đ |
| N4c làm tròn sai, đồng bộ máy chủ + bản dựng quầy (`lamTron.js` + `client/dist`) | `DB-LAM-TRON` | BẮT — 10 · ✗ Q1 quầy · Làm tròn · màn thu tiền 500đ · trọng tài −500đ |
| N4d App đã trả mà không ra đơn (`server/utils/donApp.js`) | `DB-APP-KHONG-RA-DON` | BẮT — 18 · ✗ A2 App · đã trả mà không có đơn |
| một ngày: báo cáo ngày ≠ Σ đơn (`server/routes/reports.js`) | `DB-BAO-CAO-NGAY` | BẮT — một ngày · ✗ D45 cả ngày · Báo cáo: tổng bán |
| tiến trình con dùng môi trường lúc khởi động (`chay.js`) | `BV-CON-MOI-TRUONG-GOC` | BẮT — tự thử · BƯỚC HỎNG đọc báo cáo |

Ghi chú `DB-LAM-TRON`: bản đầu chỉ sửa máy chủ → LẠC (máy chủ tự từ chối "Giá hoặc số dư vừa thay đổi" vì quầy có bản RIÊNG của luật làm tròn,
`client/src/pages/BanHang/tinh.js:31`) — đổi thành sai đồng bộ hai bên, đúng kiểu lỗi chỉ trọng tài bắt được.
