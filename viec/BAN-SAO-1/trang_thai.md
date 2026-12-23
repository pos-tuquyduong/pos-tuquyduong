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
  `BV-CON-MOI-TRUONG-GOC`); (2) ~~bước thu tiền hỏng thì số trên màn bị bỏ … (`7328bd7d`, khoá bằng `DB-LAM-TRON`)~~ — **SAI, soát vòng 1 bắt (lỗi 3)**: `7328bd7d` là
  mã chết (t.buoc ném lại nên mã sau bước không chạy), DB-LAM-TRON không khoá nó. Sửa thật ở vòng sửa 1 (`buocSo`), khoá bằng `DB-LAM-TRON-CHI-QUAY` — xem dưới.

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

## Soát vòng 1 (`/ra-soat`, agent độc lập, HEAD `044e619d`) — nguyên văn
Mốc của lệnh soát `3a60084c^` kéo cả phần KHOP-TIEN-1 ghép từ main (`3a345d46` ghép `bc43ad4f`) → người soát đọc thay đổi thật `git diff bc43ad4f HEAD` (25 file).

```
KHÔNG ĐẠT

Tóm tắt: bản sao chạy được (mình tự chạy `node cong_cu/ban_sao/chay.js --chi 17_` và được 1 tình huống, 5/5, 9 s; `node cong_cu/thu_BANSAO1.js` được 55 đạt · 0 hỏng). Mình tìm được 5 lỗi đáng kể. Chúng không làm trang báo xanh oan một chỗ tiền sai, nhưng có hai chỗ khoá an toàn chưa có phép nào canh, một lỗi chạy thật đã tái hiện được, và một "bản vá" là mã chết. Thêm vào đó, mục nghiệm thu "nút GitHub" chưa có bằng chứng.

LỖI TÌM ĐƯỢC:
1. `cong_cu/ban_sao/chay.js:123` với `:148` — K5/K7: lệnh tự xoá mốc so sánh của chính nó. Dòng 123 gọi `datThuMucBaoCao(RA)`, xoá cả thư mục `--ra`, trong đó có `ket_qua.json` của lần trước. Tới dòng 148 mới đọc `--so-voi`, nên đọc hụt và báo SẬP, thoát 2, không ghi ra trang nào. Đã TÁI HIỆN: chạy lần 1 `--chi 17_ --ra <tạm>/td1`, lần 2 thêm `--so-voi <tạm>/td1/ket_qua.json` thì ra `Bản sao: SẬP — ENOENT … ket_qua.json … chay.js:148:51`. Đây chính là cách dùng tự nhiên ở `HUONG_DAN.md:24-25`: `--ra` mặc định là cùng một thư mục tạm, mà Q3 đã duyệt cách tách "ĐỎ MỚI" bằng `--so-voi`. Lỗi lại chỉ lộ SAU khi chạy trọn khoảng 5 phút. Cách sửa: đọc và kiểm `--so-voi` trước dòng 123, và từ chối khi tệp đó nằm trong `--ra`. Thêm một ca thử.
2. `cong_cu/ban_sao/chay.js:40-42` (tự gọi lại chính mình qua `--require khoa.js`) và `:61` (`'--require', KHOA` cho tiến trình con) — K3, thuộc Soát bảo mật: không phép nào canh hai chỗ này. `thu_BANSAO1.js:35-61` chỉ thử một tiến trình mình tự mở bằng `--require`. Còn A1–A4 (`:153-167`) chỉ chạy chay.js tới chỗ từ chối, nên dừng ở A1 của gia_lap (`gia_lap/chay.js:54`) trước khi tới đoạn cần canh. Hậu quả: xoá dòng 40-42 thì máy chủ POS trong tiến trình chính nghe mọi giao diện (`gia_lap/chay.js:228-231` đặt PORT=0, `server/index.js:242` không có host). Xoá `--require` ở dòng 61 thì tiến trình con hở lại chỗ "IP viết thẳng". Cả bài khung lẫn bản chạy trọn vẫn xanh. `dot_bien.py` cũng không có đột biến cho hai chỗ này, trong khi đã có mẫu tương tự (BV-CON-MOI-TRUONG-GOC). Lời ở `khoa.js:2-3` "không tiến trình nào lọt khoá" và ca C7 của kế hoạch ("tiến trình chính VÀ tiến trình con") vì vậy chưa có khoá.
3. `cong_cu/ban_sao/quay.js:30,96`, `dung.js:47-49`, `14_gio_vang_giua_chung.js:39,70` — K1/K3: bản vá `7328bd7d` là MÃ CHẾT. `t.buoc` ném lại lỗi sau khi ghi bước hỏng (`cong_cu/tu_thu/chay.js:136-140`, có `throw e`), và không kịch bản nào bọc `banDon` bằng try (grep ra 0 chỗ). Vì vậy khi bước thu tiền hỏng, `soDonMan(…, 0, …)` không bao giờ được gọi: số đã đọc trên màn bị BỎ, không như chú thích `dung.js:47` nói. Cũng chưa bao giờ có chuyện "so nhầm `t.don` cũ". `trang_thai.md:106` ghi "đã sửa … khoá bằng DB-LAM-TRON" là SAI: `trang_thai.md:127` tự kể bản đầu của DB-LAM-TRON bị LẠC đúng vì đường này (máy chủ từ chối thì chỉ thấy "bước hỏng", không có dòng số), rồi đột biến được đổi để NÉ đường này thay vì sửa đường. Lỗi này không gây xanh oan (bước hỏng vẫn đỏ), nhưng mất dòng số chẩn đoán, và lời "đã sửa" là sai. Cùng khuôn: chú thích `18_app_qua_cua_kh.js:27` nói "bước đặt sập vẫn phải xét đã trả mà không có đơn", nhưng nếu `chayMot` ném lỗi thì dòng 28-33 cũng không chạy.
4. `cong_cu/thu_BANSAO1.js:181` (W2) — K3, tên ca nói một đằng mà kiểm một nẻo. Ca tên "quyền đúng một dòng contents: read" nhưng biểu thức không kiểm các dòng sau. Đã thử bằng node: khối `permissions:\n  contents: read\n  actions: write\n  packages: write` vẫn cho W2 = true, và W3 (`:182`) chỉ bắt `secrets.` / `token:`. Mẫu nút hiện tại đúng, nhưng phép canh có lỗ ở đúng mục Soát bảo mật. Nên so BẰNG cả khối permissions.
5. `cong_cu/thu_BANSAO1.js:226-230` + `viec/BAN-SAO-1/bang_chung_do.txt` — K3 (khuôn "bài đỏ thoát NGAY", HOC-2b): bằng chứng đỏ trên gốc `3e08f8d` chỉ có một dòng chặn "chưa có cong_cu/ban_sao/", tức 1 hỏng. Không ca nào trong 55 ca thật chạy tới (kể cả D1, ca vốn sẽ đỏ thật trên gốc vì chưa export `taoBo`). Chỉ 5 ca có đột biến BAI chứng là đỏ được (K1, K2, K3, S7, S9). Khoảng 50 ca còn lại (T1–T9d, A1–A5, W1–W6, D1–D2, S1–S6, K1b/c, K2b, K3b/c, K4/K4b, K5) chưa có bằng chứng nào cho thấy chúng đỏ được.

Lỗi nhẹ:
6. `cong_cu/ban_sao/dung.js:86-98` — `soGio()` là mã chết, không ai gọi (grep chỉ ra đúng dòng định nghĩa). Trái LUAT §3 "không để code chết".
7. `cong_cu/ban_sao/quay.js:116` — K1/K4: chú thích "Bản sao chỉ gọi hàm này, không gọi thẳng khop" là sai. `dung.js:12,49` dùng `soDon` của khop, mà `soDon` chính là `soMong` của khop (`khop/so.js:39`). Phép S9 (`thu_BANSAO1.js:220-222`) chỉ dò dạng `{ soMong } = require(...)` nên không thấy. Rủi ro thấp vì `doc_noi` có `_batBuoc`, nhưng lời khẳng định sai.
8. `cong_cu/ban_sao/kich_ban/11_man_khach.js:20-23` — `chuMk`: biểu thức không khớp thì ra `Number('')`, tức 0, không phải `undefined`/NaN. Trái nguyên tắc "không đọc được thì không thành 0" (`tu_thu/chay.js` soTien). Chỉ xanh oan khi số mong bằng 0.
9. `cong_cu/ban_sao/kich_ban/16_mat_mang.js:82-83` — K3: tên ca "không tự in lại" nhưng cái được đo là số dòng nhật ký in của máy chủ. Ca còn khoá cứng `so_in: 0` lúc mất mạng, tức chính hành vi đang treo ở Phát hiện chờ chủ quán quyết. Đầu file (dòng 6) lại ghi "không phán ở đây".
10. `cong_cu/ban_sao/kich_ban/14_gio_vang_giua_chung.js:52` — gọi `mong(ttMo, kh)` nhưng đối số thứ hai của `mong` là `giao` (`khop/so.js:24`). Hiện vô hại vì không so `phi_goc`.
11. `cong_cu/ban_sao/kich_ban/12_hoan_huy.js:82` — công thức `tienTinhDiem` chép nguyên từ `cong_cu/khop/don_co_dinh.js:172`. Bị ép chép vì khop là vùng Cấm, nhưng nên ghi Phát hiện, để việc sau đưa nó thành hàm chung của trọng tài.
12. `cong_cu/ban_sao/HUONG_DAN.md:21` ghi "--nhanh khoảng 10–15 phút" trong khi đo được 269 s (`trang_thai.md:101`). `:73` ghi "bước … không so được số nào thì đỏ", nhưng code kiểm theo từng KỊCH BẢN, không theo bước (`tong_duyet.js:25`). `:34` bảo "chọn nhánh việc" mà không nói nhánh đó phải có sẵn tệp workflow thì mới chạy được.
13. `cong_cu/ban_sao/chay.js:59-66` — `con()` không có giới hạn thời gian: một tiến trình con treo thì cả lệnh treo, không ra trang nào (trên GitHub thì tới hạn 60 phút). Khi SẬP (`:160`) các tiến trình con không bị dừng, chạy tiếp mồ côi.

NGHI NGỜ:
- `con()` gộp stdout và stderr theo thứ tự từng mảnh về (`chay.js:62-64`). Về lý thuyết một dòng `✗` hoặc dòng tổng có thể bị cắt ngang, làm `docKhop` đọc sai. Mình chưa gặp thật.
- `actions/upload-artifact@ea165f8…` (v4.6.2) chạy trên node20. Đến cuối 2026 GitHub có thể ép lên node24 hoặc cảnh báo. `HUONG_DAN.md:80-81` đã nói thẳng là chưa đối chiếu.
- Thời gian trên máy GitHub (2 lõi) chưa đo; "15–20 phút" ở `HUONG_DAN.md:35` là ước lượng.
- `docKhop` (`tong_duyet.js:129-139`) không so số dòng `✗` đọc được với "N chỗ hỏng" của dòng tổng (chỉ bắt trường hợp 0 dòng). Nó cũng bỏ qua mã thoát của tiến trình con.

NGHIỆM THU: 5/6 mục có bằng chứng · mục thiếu: "nút GitHub chạy được và tải trang về được".
- N1 một lệnh dựng + chạy + ra trang: có (`trang_thai.md:101`, mình chạy lại `--chi 17_` cũng ra trang).
- N2 nút GitHub: THIẾU. Chưa chạy thật, việc này cần chủ quán dán tệp (Q2=A). Có phép tĩnh W1–W6 nhưng W2 có lỗ (lỗi 4). `trang_thai.md` (báo cáo hiện hành) KHÔNG ghi CHƯA KIỂM cho nút; chỉ `ke_hoach.md:140` có ghi, và `HUONG_DAN.md:80` nói riêng phần ghim mã của bước tải lên.
- N3 mỗi kịch bản có ảnh và số: có (`tong_duyet.js:19-28`, số phép từng kịch bản ở `trang_thai.md:100-101`).
- N4 đột biến màn khách / bill App / làm tròn / App trả mà không ra đơn: có theo bảng ở `trang_thai.md:120-123` (máy ghi, mình không chạy lại).
- N5 không đổi `server/` / `client/src/`, A1/A2, không `.env`, không Turso: có. `git diff --stat bc43ad4f HEAD -- server client tu_chay cong_cu/khop cong_cu/gia_lap .github package.json` rỗng; A1–A2 (`thu_BANSAO1.js:153-159`), A5 (`:168-170`); dotenv bị thay bằng bản giả ở `gia_lap/chay.js:194`.
- N6 thời gian: có (`trang_thai.md:101-102`: 269 s / 290 s).

Các mục khác:
- Mục 5 (đường tiền): không thấy kịch bản nào lấy "số mong" từ chính máy chủ. Mình rà 10–18: số mong đến từ trọng tài (`tinhDon`, `tienHuy`, `diemThuKhiHoan`, `diemMaBill`), `r.tong_giu` = `tt.tong` (`khop/chay.js:111`), hoặc số tự cài (13). Chỉ có số dư điểm hiện tại được lấy từ máy chủ làm trần (12:85-86), là hợp lệ.
- Mục 6 (P1): không đụng `client/src/`, không cần build.
- Soát bảo mật: workflow chỉ `workflow_dispatch`, `permissions: contents: read`, không secret, `persist-credentials: false`, đầu vào đi qua `env` và được kiểm bằng `case` (`tong_duyet.yml:40-47`), không chèn lệnh được. Bản sao chỉ nghe 127.0.0.1 nhờ `khoa.js`, nhưng xem lỗi 2: phép canh còn thiếu.
- Báo cáo chưa đủ: `trang_thai.md` chưa có báo cáo 7 mục và phần CHƯA KIỂM, chưa ghi kết quả `node tu_chay/cong.js chay` và `npm test -- --day-du` (`:98` ghi "--day-du chạy ở bước cổng"), mà LUAT §6.3 bắt buộc có trước khi báo xong.

CHƯA SOÁT ĐƯỢC:
- Không chạy lại `dot_bien.py` (khoảng 30 phút), nên "11/11 BẮT" là số máy ghi.
- Không chạy lại `chay.js --nhanh` / `--day-du` trọn, `npm test`, `cong.js chay`.
- Nút GitHub chưa chạy được thật từ đây.
- Không đọc hết `cong_cu/khop/doc_noi.js` / `dat.js` (vùng đã gộp ở việc khác).
- Không rà các nhánh `viec/*` song song.
- Lần chạy thử của mình để lại thư mục `/tmp/claude-0/s/771555978800/scratchpad/td1` (chỉ ở scratchpad, không ghi gì vào kho).

BÀI HỌC:
- KHOÁ: thêm ca ở `thu_BANSAO1` chứng minh chay.js tự chạy dưới khoá và tiến trình con có `--require khoa.js`, ví dụ một kịch bản rỗng in `process.execArgv` và địa chỉ đang nghe. Kèm hai đột biến BV: gỡ đoạn tự gọi lại, và gỡ `--require` trong `con()`.
- KHOÁ: W2 so BẰNG nguyên khối `permissions`.
- KHOÁ: `--so-voi` phải được đọc trước khi dọn `--ra`, kèm ca "mốc nằm trong `--ra`".
- NGUYÊN TẮC (KHUON_LOI K3/K1): "Đột biến đầu tiên LẠC vì đi đúng vào nhánh vừa vá → sửa nhánh, không đổi đột biến cho né nhánh. Vá một nhánh lỗi thì phải có ca CHẠY TỚI được nhánh đó. Hàm bước ném lại lỗi thì mã đặt sau bước là mã chết khi bước hỏng" (DB-LAM-TRON / `7328bd7d`).
- NGUYÊN TẮC (K3): "Bằng chứng đỏ trên gốc mà bị một dòng chặn 'chưa có thư mục' che hết các ca thì chưa phải bằng chứng. Phải dựng bản gốc tối thiểu để từng nhóm ca chạy tới và đỏ."
- NGUYÊN TẮC (K5): "Lệnh dọn thư mục đầu ra thì phải đọc và kiểm hết mọi tệp đầu vào trước khi dọn, và kiểm sớm, không để tới cuối lượt chạy dài."

Ghi chú: không dùng thông tin nào từ bộ nhớ (memory trống). Không sửa tệp nào trong kho, không commit.
```

## Vòng sửa 1 (sau soát vòng 1) — commit c888c84a … ab8e129f
| Lỗi soát | Sửa (file) | Ca thử | Đột biến |
|---|---|---|---|
| 1 `--so-voi` đọc sau khi dọn `--ra` | `chay.js`: đọc + kiểm mốc NGAY sau đọc đối số, trước khi dọn; mốc trong `--ra` → TỪ CHỐI thoát 3 | A6 (mốc trong `--ra`), A7 (mốc hỏng), A8 K5 (mốc hợp lệ vẫn qua) | `VS-SO-VOI-TRONG-RA-CHO-QUA` → ✗ A6 · `BV-SO-VOI-KHONG-DOC-SOM` → ✗ A7 |
| 2 khoá trong lệnh thật không ai canh | (code đúng) thêm nhóm ca `[K6]`: chạy `chay.js --chi khop` thật với tệp dò nạp sẵn, mỗi tiến trình ghi "có khoá chưa" | K6a (thân chay.js), K6b (con khớp tiền) | `BV-BO-TU-GOI-LAI-KHOA` → ✗ K6a · `BV-CON-BO-REQUIRE-KHOA` → ✗ K6b |
| 3 `7328bd7d` mã chết | `dung.js` thêm `buocSo(ten, viec, phanSo)`: so CẢ khi bước hỏng rồi ném lỗi tiếp; dùng ở `quay.js` (bước thu), 14 (thu lại), 18 (đặt App → xét "đã trả mà không có đơn") | — (đường kịch bản) | `DB-LAM-TRON-CHI-QUAY`: chỉ bản dựng quầy sai → máy chủ từ chối, bước hỏng → phải có dòng số ✗ Q1 (bản trước chỉ có "bước hỏng") |
| 4 W2 không so cả khối | `thu_BANSAO1.js` W2 so BẰNG khối permissions; W2b tự thử phép W2 | W2, W2b | `VS-NUT-THEM-QUYEN-GHI` (thêm `actions: write` vào mẫu) → ✗ W2 |
| 5 bằng chứng đỏ chỉ một dòng | bài thử chạy từng nhóm riêng (nhóm sập = một dòng ✗); dựng GỐC TỐI THIỂU → 27 ca đỏ, mọi nhóm (`bang_chung_do.txt`) | — | — |
| 6 `soGio` chết | xoá (`dung.js`) | — | — |
| 7 chú thích `quay.js` sai | sửa: số trên màn qua soMong của bản sao, số máy chủ qua soDon của khop | — | — |
| 8 `chuMk` không khớp → 0 | `11_man_khach.js`: không khớp → undefined | — | — |
| 9 O3 khoá `so_in: 0` lúc mất mạng | `16_mat_mang.js`: so PHẦN TĂNG sau 5 giây có mạng = 0 (đúng tên ca); số lúc mất mạng chỉ quan sát, không khoá (chờ chủ quán) | — | — |
| 10 `mong(ttMo, kh)` | `14`: `mong(ttMo, null)` (đối số 2 là phí giao) | — | — |
| 11 chép công thức `tienTinhDiem` | Phát hiện bên dưới (khop là vùng Cấm) | — | — |
| 12 HUONG_DAN | số đo thật; mốc `--so-voi` ngoài `--ra`; nhánh phải có tệp nút; "thiếu bằng chứng" theo kịch bản | — | — |
| 13 `con()` không hạn, mồ côi khi SẬP | `chay.js`: hạn 30 phút mỗi con (`HAN_CON_PHUT`), SẬP thì dừng mọi con còn sống | — | — |

Nghi ngờ của soát (không sửa, ghi lại): đầu ra con gộp stdout + stderr — chưa gặp dòng bị cắt; upload-artifact chạy node20 (CHƯA KIỂM, HUONG_DAN mục 6
đã nói); thời gian máy GitHub chưa đo; `docKhop` không so số dòng ✗ với dòng tổng (đã có: dòng tổng ghi 0 mà có ✗ → vẫn đỏ, ca T9d).

### Phát hiện (vòng sửa 1)
- `cong_cu/ban_sao/kich_ban/12_hoan_huy.js` chép công thức `tienTinhDiem` của `cong_cu/khop/don_co_dinh.js` (khop là vùng Cấm của phiếu, chỉ
  require được). Việc sau: đưa thành hàm xuất của trọng tài rồi gọi, bỏ bản chép.
- Bước Q5 (QR, ngân hàng giả báo tiền về) hỏng MỘT lần ở đối chứng đột biến (chờ "Đã thanh toán" quá 10 giây); chạy riêng `--chi 10_` ba lần
  liền đều sạch (27 s, 0 bước hỏng). Chưa rõ nguyên nhân (màn QR hỏi lại mỗi 3 giây). `dot_bien.py` đối chứng nay chạy lần 3 khi hai lần đầu lệch.
- Người gác chặn bộ nhớ (memory) của phiên — không đọc được ghi nhớ nào.

### Đột biến sau vòng sửa 1 (`python3 viec/BAN-SAO-1/dot_bien.py`, HEAD `ab8e129f` — các commit sau chỉ đổi `viec/`) → `Đột biến BAN-SAO-1: 17/17 BẮT`
```
ĐỐI CHỨNG 10_quay_cach_tra: hai lần đầu lệch — chạy lần 3: kb:10_quay_cach_tra[may_tinh] BƯỚC HỎNG Q5: thu tiền → màn Đã thanh toán, máy chủ ghi đơn · locator.waitFor: T | kb:10_quay_cach_tra[may_tinh] ✗ Q5 quầy · Tiền món (sau giảm từng dò
ĐỐI CHỨNG 10_quay_cach_tra: hai lần cùng 16 cặp đỏ nền
ĐỐI CHỨNG 11_man_khach: hai lần cùng 9 cặp đỏ nền
ĐỐI CHỨNG 17_,tu_thu: hai lần cùng 7 cặp đỏ nền
ĐỐI CHỨNG 18_app_qua_cua_kh: hai lần cùng 6 cặp đỏ nền
ĐỐI CHỨNG mot_ngay: hai lần cùng 552 cặp đỏ nền
ĐỐI CHỨNG thu_BANSAO1: xanh
BẮT   BV-KHOA-BO-BOC-LISTEN — ✗ K1 listen(0) không host (qua --require) → nghe 127.0.0.1
BẮT   VS-KHOA-NGHE-MOI-HOST — ✗ K2 listen(0, "0.0.0.0") → ném BAN_SAO_CHAN_MANG, không nghe
BẮT   BV-KHOA-BO-CHAN-CONNECT — ✗ K3 net.connect tới IP ngoài viết thẳng → lỗi BAN_SAO_CHAN_MANG (không nối)
BẮT   VS-SO-MONG-BO-KHOA-LA — ✗ S7 soMong của bản sao: khoá ngoài bảng khop → dòng ✗ (khop bỏ qua im lặng)
BẮT   BV-SO-MONG-THANG-KHOP — ✗ S9 trong cong_cu/ban_sao/ chỉ quay.js lấy soMong thẳng từ khop
BẮT   BV-BO-TU-GOI-LAI-KHOA — ✗ K6a tiến trình chạy thân chay.js (dựng máy chủ, trình duyệt) có khoá — chay.js tự gọi lại qua --require khoa.js
BẮT   BV-CON-BO-REQUIRE-KHOA — ✗ K6b tiến trình con (khớp tiền) có khoá — con() chạy qua --require khoa.js
BẮT   VS-SO-VOI-TRONG-RA-CHO-QUA — ✗ A6 --so-voi nằm trong --ra → thoát 3 "TỪ CHỐI … nằm trong --ra", mốc còn nguyên
BẮT   BV-SO-VOI-KHONG-DOC-SOM — ✗ A7 --so-voi không đọc được → thoát 3 "TỪ CHỐI" ngay, không dựng gì
BẮT   VS-NUT-THEM-QUYEN-GHI — ✗ W2 khối permissions BẰNG đúng một dòng contents: read (không thêm quyền nào), chỉ một khối
BẮT   DB-MANKHACH-TONG — 11_man_khach · ✗ M1 quầy · Còn phải trả · màn khách đang thu 99.580đ · trọng tài 98.580đ
BẮT   DB-BILL-APP-DONG — 18_app_qua_cua_kh · ✗ A1 App · Giảm hạng · đơn đã ghi 7.420đ · hoá đơn máy chủ 7.420đ · tờ in quầy 7.420đ · báo giá App 7.420đ · bill trong App 98.580đ · trọng tài 7.420đ
BẮT   DB-LAM-TRON — 10_quay_cach_tra · ✗ Q1 quầy · Làm tròn · màn thu tiền 500đ · trọng tài −500đ
BẮT   DB-LAM-TRON-CHI-QUAY — 10_quay_cach_tra · ✗ Q1 quầy · Làm tròn · màn thu tiền 500đ · trọng tài −500đ
BẮT   DB-APP-KHONG-RA-DON — 18_app_qua_cua_kh · ✗ A2 App · đã trả mà không có đơn (phiên #2, mã ACU72EK3A)
BẮT   DB-BAO-CAO-NGAY — mot_ngay · ✗ D45 cả ngày · Báo cáo: tổng bán · báo cáo ngày 21.098.452đ · trọng tài 21.098.324đ
BẮT   BV-CON-MOI-TRUONG-GOC — 17_,tu_thu · BƯỚC HỎNG đọc báo cáo · không đọc được báo cáo tự thử (index.html rỗng / hỏng — bộ tự thử sập?)
Đột biến BAN-SAO-1: 17/17 BẮT
```
Tên đột biến (đủ 17): BV-KHOA-BO-BOC-LISTEN · VS-KHOA-NGHE-MOI-HOST · BV-KHOA-BO-CHAN-CONNECT · VS-SO-MONG-BO-KHOA-LA · BV-SO-MONG-THANG-KHOP ·
BV-BO-TU-GOI-LAI-KHOA · BV-CON-BO-REQUIRE-KHOA · VS-SO-VOI-TRONG-RA-CHO-QUA · BV-SO-VOI-KHONG-DOC-SOM · VS-NUT-THEM-QUYEN-GHI · DB-MANKHACH-TONG ·
DB-BILL-APP-DONG · DB-LAM-TRON · DB-LAM-TRON-CHI-QUAY · DB-APP-KHONG-RA-DON · DB-BAO-CAO-NGAY · BV-CON-MOI-TRUONG-GOC.
Ghi chú: đối chứng 10 lại gặp Q5 hỏng một lần (lần thứ 2 trong khoảng 7 lần chạy kịch bản 10 trong bản chép; chạy thẳng 3/3 sạch) — lần 3 trùng lần 2
nên nhận. Số cặp đỏ nền của 10 nay 16 (bản ghi trước 24) — CHƯA truy nguyên vì sao giảm (chạy thẳng `--chi 10_` ba lần: mỗi lần 5 dòng lệch, 0 bước hỏng,
đều là lệch khop đã biết); phép BẮT chỉ cần hai lần đối chứng khớp nhau.
