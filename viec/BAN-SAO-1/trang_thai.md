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
| 5 bằng chứng đỏ chỉ một dòng | bài thử chạy từng nhóm riêng (nhóm sập = một dòng ✗); dựng GỐC TỐI THIỂU → 24 ca đỏ + 3 dòng "nhóm sập" (soát vòng 2: nói quá "27 ca đỏ"; [T]/[S] chỉ đỏ cấp nhóm — làm lại ở vòng sửa 2) | — | — |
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

Kiểm sau vòng sửa 1: `npm test -- --day-du` → `ĐẾM (không đoán):  PASS 252  ·  FAIL 0  ·  CẢNH BÁO 3`.

## Soát vòng 2 (`/ra-soat`, agent độc lập, HEAD `fa8a0949`) — nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: vòng sửa 1 đã sửa đúng phần lớn lỗi của vòng 1. `--so-voi` giờ được đọc trước khi dọn thư mục kết quả. Nhóm ca [K6] bắt được việc gỡ khoá ở cả tiến trình chính lẫn tiến trình con. `buocSo` không còn là mã chết. `soGio` đã xoá, `chuMk` đã sửa. Mình tự chạy `node cong_cu/thu_BANSAO1.js` → `BAN-SAO-1: 61 đạt · 0 hỏng`, và `chay.js --chi 17_` → `1 tình huống · 0 đỏ · 8 s · ĐẠT`.

Còn MỘT chỗ NẶNG, nằm đúng ở lỗi 4 vừa sửa: phép W2 vẫn xanh oan được. Ngoài ra lỗi 9 (O3 vẫn khoá số in lúc mất mạng) và lỗi 5 (bằng chứng đỏ cho nhóm [T]/[S]) mới sửa được một phần, kèm vài lỗi nhẹ. Bản sửa 2 nhỏ.

LỖI TÌM ĐƯỢC:
1. NẶNG — K3, xanh oan ở phép canh của mục Soát bảo mật. `cong_cu/thu_BANSAO1.js:225-229` (W2/W2b). `khoiQuyen` lấy khối `permissions:` bằng `/^permissions:[ \t]*\n((?:[ \t]+.*\n?)*)/m`, nên khối dừng ở dòng trống đầu tiên. Bỏ chú thích (`:220`, `replace(/#.*$/gm,'')`) cũng biến một chú thích ở cột 0 thành dòng trống. Mình thử bằng node:
   - `'permissions:\n  contents: read\n\n  actions: write\njobs:\n'` → `quyenDung` = true.
   - `'permissions:\n  contents: read\n# x\n  actions: write\n…'` (sau khi bỏ chú thích) → true.
   Như vậy mẫu nút có thêm quyền ghi vẫn qua W2. W2b chỉ thử biến thể không có dòng trống. Lỗi 4 của vòng 1 ("so BẰNG cả khối") vì vậy chưa kín. Sửa đơn giản: lấy khối tới dòng KHÔNG thụt lề đầu tiên, bỏ qua dòng trống; hoặc thêm phép "phần máy đọc không có `write`". Thêm ca W2b cho dòng trống và cho chú thích cột 0. Thêm đột biến `VS-NUT-QUYEN-SAU-DONG-TRONG`.
2. NHẸ — K3/K1, lỗi 9 chưa sửa hết. `cong_cu/ban_sao/kich_ban/16_mat_mang.js:92` vẫn so tổng tuyệt đối `so_in === 1` sau lần in lại. Tổng này bằng (số in lúc mất mạng) + (phần tăng sau 5 giây) + 1, nên dòng 92 vẫn khoá "số in lúc mất mạng = 0". Đầu file (`:7`) lại ghi "Số lần máy chủ ghi LÚC mất mạng chỉ là quan sát … KHÔNG khoá ở đây". Dòng 89 đã đổi sang tương đối (`choIn(id, sauCho + 1)`), dòng 92 thì chưa. Nên so `soIn() - sauCho === 1`.
3. NHẸ — K3, lỗi 5 mới sửa một phần. Ở `viec/BAN-SAO-1/bang_chung_do.txt:33,55,59`, nhóm [T] (17 ca T1–T9d) và [S] (S1–S6, S8) trên "gốc tối thiểu" chỉ đỏ bằng một dòng "nhóm … sập". Lý do: `tong_duyet.js`/`quay.js` là `module.exports = {}`, nên bài sập ngay ở hàm đầu và không ca nào chạy tới phép kiểm của nó. Mình đã đối chiếu bản chạy thật ở `/tmp/claude-0/s/771555978800/scratchpad/do_goc_khung.txt`. Đây vẫn là khuôn "bài đỏ thoát NGAY" (HOC-2b), chỉ ở cấp nhóm. Riêng S7 và S9 có đột biến. Mình xem nhanh các ca T thì đều so cụ thể, không thấy ca rỗng, nên không kết luận xanh oan. Trong `trang_thai.md`, bảng "Vòng sửa 1" dòng 5 ghi "27 ca đỏ, mọi nhóm" là nói quá: có 3 trong 27 dòng là dòng "nhóm sập", không phải ca.
4. NHẸ — K5/K4. `cong_cu/ban_sao/chay.js:38,45` resolve `--ra`/`--so-voi` theo thư mục hiện tại. Dòng `:49` tự gọi lại với `cwd: GOC` và argv thô, nên tiến trình trong resolve lại theo gốc kho. Mình đã tái hiện: đứng ở scratchpad chạy `node …/chay.js --chi khong_co --ra ra_tuongdoi --so-voi moc_tuongdoi.json` (tệp có thật trong scratchpad) → `TỪ CHỐI — --so-voi /home/user/pos-tuquyduong/moc_tuongdoi.json: không đọc được (ENOENT)`. Tức là từ chối oan. Cũng vì thế, `--ra` tương đối sẽ tạo thư mục NGAY TRONG kho (đọc từ code; mình không chạy để khỏi ghi vào kho). Phần `--ra` có từ trước vòng sửa, nhưng phép kiểm mới thừa hưởng nó. Cách dùng có ghi trong tài liệu (đứng ở gốc kho, `HUONG_DAN.md:15`) và nút GitHub thì không bị. Sửa: truyền đường dẫn đã resolve xuống tiến trình con.
5. NHẸ — K3, khoá cho `buocSo` chưa đủ. `dung.js:48-53` được dùng ở `quay.js:70-95`, `14_gio_vang_giua_chung.js:59-69` và `18_app_qua_cua_kh.js:114-121`. Chỉ đường của quay.js có đột biến chạy tới nhánh "bước hỏng mà vẫn so": `DB-LAM-TRON-CHI-QUAY` (`dot_bien.py:56`). Nhánh hỏng của 14 và 18 không có ca nào chạy tới. Riêng 18, `chayMot` (`khop/chay.js:61-114`) gần như luôn trả `hong` chứ không ném, nên nhánh đó hầu như không bao giờ chạy. Câu chú thích `dot_bien.py:55` "Đột biến đưa đúng đường cũ trở lại" không chính xác: đột biến này không đưa lại mã cũ, nó chỉ dẫn vào nhánh hỏng.
6. NHẸ — K4, số đọc trong bước vẫn bị bỏ khi bước đó hỏng. Grep ra 9 bước đọc số trên màn ngay trong thân bước; chỉ 3 bước đã chuyển sang `buocSo`. Còn lại 6: `quay.js:31-42` (giỏ), `:43-69` (màn thu tiền), `14:44-51`, `16:42-48`, `16:70-76`, `18:125-136`. Hậu quả chỉ là mất dòng số để chẩn đoán; bước vẫn đỏ nên không xanh oan.
7. NHẸ — K1. `chay.js:65` ghi chú `HAN_CON_PHUT` "không treo cả lệnh tới hạn 60 phút của nút GitHub". Nhưng hạn tính cho TỪNG tiến trình con: khop chạy song song tới 30 phút, rồi tự thử chạy sau đó tới 30 phút nữa, cộng `npm ci` + cài trình duyệt, có thể vượt `timeout-minutes: 60` (`tong_duyet.yml:23`). Phần kịch bản chạy trong tiến trình chính cũng không có hạn tổng.
8. NHẸ — K1. `bang_chung_do.txt:39` chép tên ca A5 là "không nhắc tệp bí mật / dotenv …", trong khi tên thật từ trước tới nay là "không nhắc .env / dotenv / địa chỉ Turso" (`git show 6cd7edf0:cong_cu/thu_BANSAO1.js:169`, HEAD `:170`). Bằng chứng không phải nguyên văn đầu ra mà không ghi chú điều đó.

NGHI NGỜ:
- N1 trên HEAD: kể từ `c888c84a` không có bản ghi nào chạy trọn `--nhanh`. Đối chứng của dot_bien chỉ chạy lại 10, 11, 17+tự thử, 18 và một ngày trên `ab8e129f`; mình đã kiểm `git diff ab8e129f HEAD` chỉ đổi `trang_thai.md`. Các kịch bản 12, 13, 15 (dùng `banDon` → `buocSo`), 14 và 16 (đã sửa trong vòng sửa 1) cùng phần khớp đơn cố định chưa có lần chạy nào sau khi sửa. Mình chỉ được phép chạy `--chi 17_` nên chưa tự kiểm.
- Không có phép nào nối `--so-voi` hợp lệ vào trang: dòng `chay.js:159` (`if (MOC) T.soVoi`) không có ca. A8 dừng ở "không có tình huống nào khớp"; T3 chỉ thử hàm `soVoi` riêng lẻ.
- Nếu ai gỡ riêng `'--require', KHOA` ở `chay.js:49` mà vẫn giữ lệnh tự gọi lại, tiến trình sẽ tự sinh lại không dừng (không có chốt chặn). Mã hiện tại không lỗi; đây chỉ là rủi ro khi có người sửa.
- Mốc đi qua liên kết tắt (symlink) trỏ vào `--ra` sẽ lọt phép từ chối (`chay.js:41` dùng `path.resolve`, không `realpath`). Vô hại vì mốc đã được đọc vào bộ nhớ trước; chỉ tệp cũ bị xoá.

Các lỗi vòng 1 đã sửa đúng (đọc code thật):
- Lỗi 1: `chay.js:39-45` đọc và kiểm mốc ngay sau khi đọc đối số, trước `datThuMucBaoCao` (`:134`). A6/A7/A8 ở `thu_BANSAO1.js:174-190` xanh; tên neo đột biến khớp đúng 1 lần.
- Lỗi 2: [K6] ở `thu_BANSAO1.js:196-214`. Lớp dò nạp qua NODE_OPTIONS, được truyền xuống vì `con()` dùng `MOI_TRUONG_GOC`, một bản chụp `process.env` (`chay.js:54,70`). Mọi tiến trình con đều đi qua cùng một hàm `con()` (`:138,139,141,151`). Tiến trình con thứ cấp của gia_lap (`gia_lap/chay.js:114`) chỉ sinh khi gia_lap chạy làm chính; khop nạp nó bằng `.main()` ngay trong tiến trình (`khop/chay.js:49`). Không thấy lỗ nào ở tiến trình vỏ hay ở tiến trình con khác.
- Lỗi 3: mã chết cũ đã hết; grep `soDonMan` chỉ còn 2 chỗ gọi, cả hai trong `buocSo`. Phần còn lại xem lỗi 5 và 6 ở trên.
- Lỗi 4: xem lỗi 1 ở trên — còn lỗ.
- Lỗi 6–8: đã sửa (grep `soGio` = 0; chú thích `quay.js:115-116` đúng; `11_man_khach.js:24` trả undefined).
- Lỗi 9: sửa một phần (xem lỗi 2 ở trên).
- Lỗi 10: `14:52` đã thành `mong(ttMo, null)`.
- Lỗi 11: đã ghi Phát hiện.
- Lỗi 12: `HUONG_DAN.md:21-22,25-26,35-37,75` khớp code (`tong_duyet.js:19-27`).
- Lỗi 13: `chay.js:65-77` có hạn cho từng tiến trình con, `:173` dừng các con khi SẬP. Phần ghi chú "không treo tới 60 phút" thì xem lỗi 7.

Soát theo thứ tự:
1. K3: bài thử đỏ trên gốc là thật (`do_goc_khung.txt`): 24 ca đỏ thật + 3 dòng nhóm sập. Ca xanh trên gốc tối thiểu gồm K4/K4b, A5, W3 (ca "phải KHÔNG") và W2b (tự kiểm phép W2, không đụng code của việc). Không có ca xanh nào khác ngoài nhóm này. Bài kiểm sự VẮNG MẶT của mẫu nguy hiểm thông qua hành vi: nghe 0.0.0.0, nối ra ngoài, tiến trình chạy thiếu khoá — chứ không chỉ dò marker. Lỗ còn lại: lỗi 1 và 3 ở trên.
2. K4: buocSo xem lỗi 6. Grep mẫu đọc hỏng thành 0 (`Number(... || '')`): 0 chỗ còn lại; `11:74` cho ra NaN chứ không phải 0.
3. K5: các luồng hợp lệ qua phép `--so-voi`:
   - mốc tuyệt đối nằm ngoài `--ra`: qua (A8);
   - không có `--so-voi`: không đổi;
   - nút GitHub (không có `--so-voi`, `--ra tong_duyet` tính từ gốc kho): qua;
   - mốc nằm trong `--ra` mặc định: bị từ chối CÓ CHỦ Ý, có ghi trong HUONG_DAN;
   - đường tương đối khi đứng ngoài gốc kho: từ chối OAN (lỗi 4);
   - mốc là thư mục: từ chối (EISDIR), đúng.
4. K1: lỗi 7, lỗi 8, `dot_bien.py:55`, câu "27 ca đỏ, mọi nhóm" trong trang_thai, và ghi chú `16:7`.
5. Đường tiền: số "mong" đều lấy từ trọng tài, không từ máy chủ — `quay.js:26` → `dung.js:33-39` (`tinhDon`); `14:37-38,52`; `18:137` (`r.tong_giu` = `tt.tong`, `khop/chay.js:100`); 16 là hằng số. Vòng sửa không đổi nguồn số mong.
6. P1: `git diff --name-only bc43ad4f HEAD -- server client tu_chay cong_cu/khop cong_cu/gia_lap package.json .github` → RỖNG; cây làm việc sạch.
7. Nghiệm thu: xem dòng NGHIỆM THU bên dưới.
8. Đơn giản: mốc đã được đọc vào bộ nhớ trước khi dọn, nên phép từ chối "mốc trong `--ra`" không còn cần thiết. Bỏ nó đi thì chủ quán khỏi phải chép tệp ra chỗ khác, và lỗ liên kết tắt cũng hết. Khối W2 cũng nên viết đơn giản hơn (lỗi 1).

NGHIỆM THU:    5/6 mục có bằng chứng · mục thiếu: N2 (nút GitHub chạy thật).
- N1 có số đo 269 s ở bản trước vòng sửa; trên HEAD thiếu một lần chạy trọn (xem NGHI NGỜ).
- N2: W1–W6 xanh nhưng W2 có lỗ; chạy thật thì máy không làm được (Q2=A). Phần ghi của chính `trang_thai.md` chưa có dòng CHƯA KIỂM cho nút; chỉ có ở `ke_hoach.md:140` và trong đoạn trích báo cáo soát vòng 1. Đây là "chưa tới bước" (báo cáo 7 mục viết sau), không tính là lỗi code.
- N3: `tong_duyet.js:19-27` + T1/T1b xanh.
- N4: 17/17 BẮT do máy ghi trên `ab8e129f` (cùng code với HEAD); mình không chạy lại.
- N5: diff rỗng (mình đã kiểm).
- N6: A1/A2/A5 xanh (mình đã chạy).
- Ngoài N1–N6: N6b (K1–K6 xanh) và N7 (269/290 s, đo ở bản trước vòng sửa).
- Báo cáo 7 mục, `npm test -- --day-du` và `node tu_chay/cong.js chay`: chưa tới bước.

CHƯA SOÁT ĐƯỢC:
- Không chạy `dot_bien.py`, `--nhanh`/`--day-du` trọn, `npm test`, `cong.js chay`.
- Không chạy kịch bản 12–16 trên HEAD.
- Không dựng lại "gốc tối thiểu"; chỉ đọc bản ghi có sẵn trong scratchpad.
- Không chạy được nút GitHub thật; không đối chiếu mã ghim của các action.
- Không rà các nhánh `viec/*` song song.
- Lần chạy của mình để lại `/tmp/claude-0/s/771555978800/scratchpad/v2_17/` và `/tmp/claude-0/s/771555978800/scratchpad/moc_tuongdoi.json`, đều ngoài kho.

BÀI HỌC:
- KHOÁ: phép đọc khối YAML theo thụt lề phải bỏ qua dòng trống và chú thích ở cột 0, kèm ca thử cho cả hai. Hoặc khoá bằng phép "không có `write` trong phần máy đọc".
- NGUYÊN TẮC (K3): "gốc tối thiểu" phải có hàm GIẢ trả rỗng, không phải `module.exports = {}`. Nhóm sập ở hàm đầu vẫn là "bài đỏ thoát NGAY", chỉ ở cấp nhóm.
- NGUYÊN TẮC (K4/K5): tiến trình tự gọi lại với `cwd` khác phải nhận đường dẫn đã resolve, không nhận argv thô.
- NGUYÊN TẮC (K3/K4): khi gỡ khoá một số ở một ca, grep mọi ca khác có so tuyệt đối suy ra chính số đó (`16:92`).

Ghi chú: không dùng bộ nhớ (memory trống). Không sửa tệp nào trong kho, không commit.
```

## Vòng sửa 2 (sau soát vòng 2) — commit 60a3d208 … 47d6042d
| Lỗi soát 2 | Sửa (file) | Ca thử | Đột biến |
|---|---|---|---|
| 1 NẶNG W2 dừng ở dòng trống / chú thích cột 0 | `thu_BANSAO1.js`: khối tới dòng không thụt lề đầu tiên, BỎ QUA dòng trống; thêm "phần máy đọc không có chữ write"; W2b thử 5 biến thể sai + 2 khối đúng (dòng trống, chú thích — K5) | W2, W2b | `VS-NUT-QUYEN-SAU-DONG-TRONG` (+ `VS-NUT-THEM-QUYEN-GHI` cũ) → ✗ W2 |
| 2 O3 dòng in lại vẫn khoá số lúc mất mạng | `16_mat_mang.js`: so PHẦN TĂNG khi in lại (= 1), không tổng | — | — |
| 3 gốc tối thiểu: [T]/[S] sập cấp nhóm | gốc tối thiểu có HÀM GIẢ trả rỗng; bài thử đọc an toàn ở K5, T3d → MỌI ca chạy tới phép kiểm: 56 đỏ · 7 xanh (đều ca "phải KHÔNG") | — | — |
| 4 đường tương đối đọc lại theo gốc kho | `chay.js`: vỏ đổi `--ra` / `--so-voi` / `--may-chu` sang tuyệt đối trước khi tự gọi lại | A9 (đứng ngoài kho, đường tương đối: không từ chối, không tạo thư mục trong kho) | `BV-DUONG-TUONG-DOI` → ✗ A9 |
| 5 khoá buocSo chỉ đường quầy | gom thành `soSau(khối, phần so)`; nhánh hỏng của 14 / 16 / 18 chưa có đột biến chạy tới → CHƯA KIỂM (chỉ mất dòng chẩn đoán, bước vẫn đỏ); sửa chú thích `dot_bien.py` | — | (`DB-LAM-TRON-CHI-QUAY` cho đường quầy) |
| 6 6 bước đọc số trong thân bước | `soSau` bọc: quay.js (cả 3 bước — giỏ, màn thu, thu), 14 (giỏ lúc mở, thu lại), 16 (O1/O2 lúc mất mạng), 18 (đặt App, dòng đơn ở 📦 Đơn) | — | — |
| 7 hạn con 30 phút ≠ hạn cả lệnh | `chay.js`: thêm `HAN_TONG_PHUT = 50` (dưới 60 phút của nút) → SẬP, dừng mọi con; sửa chú thích | — | — |
| 8 tên ca A5 chép không nguyên văn | `bang_chung_do.txt` nay chép NGUYÊN VĂN đầu ra (đọc từ tệp, không gõ tay) | — | — |
| nghi ngờ: `--so-voi` hợp lệ không có ca tới trang | lượt chạy [K6] thêm `--so-voi` mốc rỗng → ket_qua.json `co_moc` + câu "ĐỎ MỚI" | K6c | `BV-SO-VOI-KHONG-VAO-TRANG` → ✗ K6c |
| nghi ngờ: N1 chưa chạy trọn trên HEAD | chạy `--nhanh` trên `47d6042d` (dưới) | — | — |

Giữ nguyên, không theo gợi ý "đơn giản" của soát 2: phép từ chối mốc nằm trong `--ra` — mốc đã đọc vào bộ nhớ nên không sập, nhưng thư mục `--ra` bị
dọn thì TỆP mốc của người dùng mất; từ chối sớm giữ tệp đó (A6). Nghi ngờ "gỡ riêng `--require` ở chỗ tự gọi lại thì tự sinh không dừng": rủi ro khi
sửa mã, mã hiện tại đúng — không thêm chốt.

### Kiểm sau vòng sửa 2
- `node cong_cu/thu_BANSAO1.js` → `BAN-SAO-1: 63 đạt · 0 hỏng`. Gốc `3e08f8d`: `0 đạt · 1 hỏng`; gốc tối thiểu: `7 đạt · 56 hỏng` (`bang_chung_do.txt`).
- `node cong_cu/ban_sao/chay.js --nhanh` trên `47d6042d` → `Bản sao: 25 tình huống · 15 đỏ · 271 s · KHÔNG ĐẠT`. Kịch bản 10–18: 0 bước hỏng,
  mọi bước đạt có ảnh, phép so số 683 / 305 / 598 / 112 / 209 / 8 / 7 / 2 / 504 (16: 8 → 7 vì O3 nay một số phần tăng thay hai số tổng); dòng lệch chỉ
  là lệch khop đã biết (10: 5, 11: 2, 12: 2, 13: 1, 14: 3, 18: 1); khop đơn cố định 43 đơn · 8765 phép · 80 chỗ; một ngày 100 đơn · 18478 · 104;
  tự thử cùng 7 bước đỏ cũ (03, 04×2, 05×2, 06, 07).
- `python3 viec/BAN-SAO-1/dot_bien.py` trên `47d6042d` (commit sau chỉ đổi `viec/`) → `Đột biến BAN-SAO-1: 20/20 BẮT`:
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
BẮT   VS-NUT-THEM-QUYEN-GHI — ✗ W2 khối permissions BẰNG đúng một dòng contents: read (không thêm quyền nào), chỉ một khối, không chữ write
BẮT   VS-NUT-QUYEN-SAU-DONG-TRONG — ✗ W2 khối permissions BẰNG đúng một dòng contents: read (không thêm quyền nào), chỉ một khối, không chữ write
BẮT   BV-SO-VOI-KHONG-VAO-TRANG — ✗ K6c --so-voi hợp lệ đi tới trang: ket_qua.json có co_moc, câu đầu trang nói "ĐỎ MỚI"
BẮT   BV-DUONG-TUONG-DOI — ✗ A9 (K5) đứng ngoài gốc kho, --so-voi / --ra tương đối → theo chỗ đứng: không TỪ CHỐI, thư mục kết quả ở chỗ đứng, không tạo trong kho
BẮT   DB-MANKHACH-TONG — 11_man_khach · ✗ M1 quầy · Còn phải trả · màn khách đang thu 99.580đ · trọng tài 98.580đ
BẮT   DB-BILL-APP-DONG — 18_app_qua_cua_kh · ✗ A1 App · Giảm hạng · đơn đã ghi 7.420đ · hoá đơn máy chủ 7.420đ · tờ in quầy 7.420đ · báo giá App 7.420đ · bill trong App 98.580đ · trọng tài 7.420đ
BẮT   DB-LAM-TRON — 10_quay_cach_tra · ✗ Q1 quầy · Làm tròn · màn thu tiền 500đ · trọng tài −500đ
BẮT   DB-LAM-TRON-CHI-QUAY — 10_quay_cach_tra · ✗ Q1 quầy · Làm tròn · màn thu tiền 500đ · trọng tài −500đ
BẮT   DB-APP-KHONG-RA-DON — 18_app_qua_cua_kh · ✗ A2 App · đã trả mà không có đơn (phiên #2, mã ATAE46H43)
BẮT   DB-BAO-CAO-NGAY — mot_ngay · ✗ D45 cả ngày · Báo cáo: tổng bán · báo cáo ngày 21.098.452đ · trọng tài 21.098.324đ
BẮT   BV-CON-MOI-TRUONG-GOC — 17_,tu_thu · BƯỚC HỎNG đọc báo cáo · không đọc được báo cáo tự thử (index.html rỗng / hỏng — bộ tự thử sập?)
Đột biến BAN-SAO-1: 20/20 BẮT
```
  Tên đột biến (đủ 20): BV-KHOA-BO-BOC-LISTEN · VS-KHOA-NGHE-MOI-HOST · BV-KHOA-BO-CHAN-CONNECT · VS-SO-MONG-BO-KHOA-LA · BV-SO-MONG-THANG-KHOP ·
  BV-BO-TU-GOI-LAI-KHOA · BV-CON-BO-REQUIRE-KHOA · VS-SO-VOI-TRONG-RA-CHO-QUA · BV-SO-VOI-KHONG-DOC-SOM · VS-NUT-THEM-QUYEN-GHI ·
  VS-NUT-QUYEN-SAU-DONG-TRONG · BV-SO-VOI-KHONG-VAO-TRANG · BV-DUONG-TUONG-DOI · DB-MANKHACH-TONG · DB-BILL-APP-DONG · DB-LAM-TRON ·
  DB-LAM-TRON-CHI-QUAY · DB-APP-KHONG-RA-DON · DB-BAO-CAO-NGAY · BV-CON-MOI-TRUONG-GOC.
- Phát hiện (cập nhật): Q5 (QR, ngân hàng giả) hỏng ở đối chứng 10 lần thứ 3 — cả 3 lần đều trong BẢN CHÉP của dot_bien (node_modules nối tắt),
  chạy thẳng trong kho 4/4 sạch (3 lần `--chi 10_` + `--nhanh` trên `47d6042d`). Bản sao có thể báo "bước hỏng Q5" oan khoảng 1/7 lần; chưa rõ nguyên
  nhân → CHƯA KIỂM. Việc sau: ghi giờ máy chủ chốt phiên với giờ màn hỏi lại để truy.

### Cổng lần 1 (`node tu_chay/cong.js chay . 3a60084c^ HEAD viec/BAN-SAO-1`, HEAD `5bb958e5`) — nguyên văn
```
· CẢNH BÁO A16: `cong_cu/thu_BANSAO1.js` chạy trên gốc in 1 ca ≠ 63 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
· CẢNH BÁO A16: `cong_cu/thu_KHOPTIEN1.js` chạy trên gốc in 1 ca ≠ 106 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✗ [A20] phiếu ghi Soát bảo mật: có mà dòng "SOÁT BẢO MẬT: …" cuối của viec/BAN-SAO-1/trang_thai.md chưa có — cần "SOÁT BẢO MẬT: ĐẠT" (skill bước 8b)
✗ [A13] `npm test` đỏ:
> pos-system-turso@2.3.0 test
> node kiem_tra_truoc_khi_giao.js
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ [A16] viec/BAN-SAO-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHOPTIEN1.js: <N>"
✗ CỔNG ĐỎ (CHẠY) — 4 lý do
```
Truy nguyên từng dòng ✗:
- A20: chưa tới bước 8b (soát bảo mật) — đúng hẹn.
- A16 `thu_KHOPTIEN1.js`: bài của KHOP-TIEN-1 vào nhánh qua ghép main; đã chép bằng chứng (đỏ trên mốc 0/1, xanh 106) vào `bang_chung_do.txt` (`29d8858b`).
- A13 `npm test` / `--day-du` "đỏ" mà không in gì ngoài dòng đầu: cổng chạy mỗi lệnh kiểm với hạn 900 s (`tu_chay/cong.js` A13, `timeout: 900000`), cắt
  thì không có dòng ĐẾM. Đo trên máy này: `npm test` chạy riêng 13:03:29 → xong trước 13:20:21, `PASS 246 · FAIL 0 · CẢNH BÁO 2`; tổng số giây các
  bài chạy thật tự in là 975 s (175 bài; lâu nhất thu_HIENTHI1 39.5 s, tu_chay/thu_cong 35.9 s, thu_TRAMMAC1 35.8 s) — vượt 900 s. Việc này KHÔNG
  thêm bài nào vào `npm test` (`grep BANSAO1 kiem_tra_truoc_khi_giao.js` = 0; phiếu Cấm); `thu_KHOPTIEN1` trong npm test 6.5 s. Chạy riêng
  `npm test -- --day-du` hai lần đều `PASS 252 · FAIL 0 · CẢNH BÁO 3`. `tu_chay/` là vùng Cấm + khung đóng băng → không sửa; Phát hiện: hạn 900 s
  của A13 sát / dưới thời gian thật của bộ kiểm trên máy mây — chat xét nâng hạn hoặc tách. CHƯA KIỂM: cổng `cong.yml` trên máy GitHub.

## Soát vòng 3 — vòng CUỐI (`/ra-soat`, agent độc lập, HEAD `b5460e57`) — nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: các lỗi vòng 2 nêu đều đã sửa đúng ở chỗ được chỉ ra. Nhưng phép **W1** (canh "chỉ chạy khi bấm nút") mắc đúng cái lỗ mà vòng 2 xếp NẶNG ở W2: thêm một dòng trống hoặc một chú thích ở cột 0 vào khối `on:` là `push` / `pull_request_target` / `schedule` lọt qua — mình đã thử bằng node. Phép **W3** (canh "không dùng khoá") cũng bỏ lọt các cách viết thông dụng. Cả hai thuộc mục Soát bảo mật của phiếu, nên còn lỗi NẶNG ở vòng cuối → theo LUAT §6.5 máy phải dừng và ghi `## Câu hỏi`, không tự làm vòng 4.

Mình tự chạy trên HEAD `b5460e57`:
- `node cong_cu/thu_BANSAO1.js` → `BAN-SAO-1: 63 đạt · 0 hỏng`.
- `node cong_cu/ban_sao/chay.js --chi 17_ --ra <scratchpad>/v3_17` → `Bản sao: 1 tình huống · 0 đỏ · 10 s · ĐẠT`.

KIỂM 7 LỖI VÒNG 2 (đọc code thật):
1. W2/W2b (`thu_BANSAO1.js:240-260`): đã kín với mọi thay đổi vô tình. Mình thử bằng `w2.js`:
   - Bị chặn: tab, quyền thêm sau dòng trống, quyền thêm sau chú thích cột 0, khối thứ hai trong jobs, `write-all`, `permissions : write-all`.
   - Được nhận (đúng): `permissions: # c`, CRLF, mẫu thật.
   - Chỉ lọt khi cố tình viết lách: khoá có nháy (`"permissions":` / `'permissions':`) hoặc `permissions :` có khoảng trắng trước dấu hai chấm, ở cấp job, kèm thoát chữ `"\x77rite"` → xem NGHI NGỜ.
2. O3 (`16_mat_mang.js:91-92`): đã so phần tăng `soIn() - sauCho === 1`. Chú thích `:5-7` nay khớp code. ĐÚNG.
3. `bang_chung_do.txt`: mình suy từng ca trên gốc tối thiểu như dòng 13-15 mô tả và ra đúng 7 ca xanh: K4, K4b, T1c, A5, W2b, W3, S9 (63 − 7 = 56 đỏ), khớp dòng 89. Mọi nhóm chạy tới phép kiểm. Riêng W2b là ca tự thử của phép kiểm, không phải ca "phải KHÔNG" (xem lỗi 6).
4. `chay.js:49-53`: vỏ đổi `--ra` / `--so-voi` / `--may-chu` sang đường tuyệt đối trước khi tự gọi lại; `:66` resolve lại lần nữa, vô hại. A9 xanh trong lần chạy của mình. ĐÚNG.
5. `soSau` (`dung.js:49-54`): đúng — so xong mới ném lỗi, dòng lệch gắn vào bước ghi cuối (bước hỏng do `ghiHong` đẩy vào cuối, `tu_thu/chay.js:127-139`).
   - Số chưa đọc kịp không làm sập: `undefined` ra dòng "Thiếu số" (`khop/so.js:41,60-61`), NaN ra dòng lệch.
   - 14, 16, 18 đều có chốt (`gioMo &&`, `luc !== undefined`, `tienDong !== undefined`).
   - Còn mất số ở 2 chỗ (lỗi 4, 5 bên dưới).
6. `HAN_TONG_PHUT` (`chay.js:69,138,176-181`): `setTimeout(...).unref()` gọi `sap()` khi `chay()` còn chạy → in SẬP, SIGKILL các con, thoát 2. Đúng ý. Nhưng không ra trang (xem NGHI NGỜ).
7. K6c (`thu_BANSAO1.js:214-226`): mốc rỗng → `co_moc` (`tong_duyet.js:31`) + "ĐỎ MỚI" (`tong_duyet.js:62`). Xanh trong lần chạy của mình. ĐÚNG.

LỖI TÌM ĐƯỢC:
1. `cong_cu/thu_BANSAO1.js:235-237` (W1) — khối `on:` lấy bằng `/^on:\s*\n((?:[ \t]+.*\n?)*)/m`, dừng ở dòng trống đầu tiên. Bỏ chú thích ở `:234` cũng biến chú thích cột 0 thành dòng trống. Mình chép nguyên phép vào `/tmp/claude-0/s/771555978800/scratchpad/w1.js` và thử trên mẫu thật:
   - QUA (xanh oan): `pull_request_target` sau dòng trống; `push` sau `# chú thích` cột 0; `schedule` sau dòng trống.
   - Chặn (đúng): `push` ngay sau `on:`.
   W1 cũng không có đột biến nào (`bang_chung_do.txt:94` không liệt kê W1). Đây đúng là bài học KHOÁ của soát vòng 2, nhưng chỉ áp cho W2. — K4 (cùng khuôn W2, cùng file, cách 15 dòng) + K3 (xanh oan ở phép an toàn của mục Soát bảo mật "chỉ workflow_dispatch") — **NẶNG**.
2. `cong_cu/thu_BANSAO1.js:261` (W3) — phép `/secrets\.|GITHUB_TOKEN|token:/i` chỉ chặn đúng ba cách viết, không chặn chữ `secrets` nói chung. Kết luận này mình rút từ việc đọc biểu thức; bài thử `w3.js` bị người gác chặn vì có chữ khoá nên chưa chạy được. Lọt qua:
   - `${{ secrets['KHOA'] }}` (cú pháp chỉ mục, có trong tài liệu GitHub);
   - `${{ toJSON(secrets) }}`;
   - `${{ github.token }}` — cách viết phổ biến (vd `GH_TOKEN: ${{ github.token }}`).
   Phép mang tên "không dùng secrets / khoá", là khoá cho dòng "workflow không có secret" của phiếu. — K3 (xanh oan ở phép an toàn) — **NẶNG**. Mức hại thực thấp hơn lỗi 1 (quyền chỉ `contents: read`, chỉ chủ quán bấm được), nhưng theo luật phân loại thì vẫn là phép an toàn xanh oan.
3. `cong_cu/thu_BANSAO1.js:245,248` — ba vế của W2 (bỏ qua dòng trống `continue`, đếm `permissions:` = 1, không chữ `write`) che chéo nhau. Gỡ riêng `if (!d.trim()) continue;` hoặc riêng `!/\bwrite\b/`: W2, W2b và cả hai đột biến `VS-NUT-*` vẫn xanh / BẮT nhờ vế còn lại. Không vế nào có ca hay đột biến riêng (KHUON_LOI bổ sung 11.11: "đột biến cho TỪNG vế kiểm"). — K3 — NHẸ (gộp lại vẫn chặt).
4. `cong_cu/ban_sao/quay.js:46-70` — bước 2 chỉ gán `man['màn thu tiền'] = thu` ở `:69`, cuối bước. Nếu `to.click()` (`:63`) hoặc nút Chuyển khoản (`:66-67`) ném, các số đã đọc (`tru_vi`, `con_lai`, `tien_mat_thu`, `lam_tron`) bị bỏ, dù đã bọc `soSau`. Sửa: gán `man['màn thu tiền'] = thu` ngay đầu bước. — K4 (lỗi 6 vòng 2 sửa chưa hết) — NHẸ (chỉ mất dòng chẩn đoán, bước vẫn đỏ).
5. `cong_cu/ban_sao/kich_ban/13_the_nap_gift_ma_bill.js:32-48` (`banO`) — `phaiTra` đọc ở `:41` trong thân bước rồi mới so sau bước (`:61,69,76`). Bước hỏng ở "Đã nhận tiền" / `thay` / `donSau` (vd máy chủ từ chối vì tổng sai) thì mất đúng con số gây lỗi. Soát vòng 2 và bảng vòng sửa 2 cùng bỏ sót chỗ này. — K4 — NHẸ.
6. `viec/BAN-SAO-1/trang_thai.md` (bảng vòng sửa 2, dòng 3) và `bang_chung_do.txt:92` ghi "7 xanh (đều ca 'phải KHÔNG')". W2b không phải ca "phải KHÔNG" của code việc mà là ca tự thử phép W2 (dòng 93 có giải thích, nhưng câu tóm tắt nói quá). — K1 — NHẸ.
7. `cong_cu/ban_sao/HUONG_DAN.md:29` — không nói rằng quá 50 phút (`chay.js:69`) thì lệnh SẬP và KHÔNG có `tong_duyet.html`. Lúc đó nút GitHub chỉ tải lên `nhat_ky/` (`tong_duyet.yml:55` chỉ `warn`). Chủ quán sẽ tải về một tệp nén không có trang mà không biết phải dán gì cho chat. — K1 / lời dặn — NHẸ.

NGHI NGỜ:
- W2 lọt khi cố tình viết lách (đã thử, `w2.js`: QUA): `"permissions": {actions: "\x77rite"}`, `'permissions': …` hoặc `permissions : "\x77rite-all"` ở cấp job. Chỉ xảy ra khi cố ý, nên mình không xếp vào lỗi. Nếu muốn kín hẳn: so bằng toàn bộ phần máy đọc của mẫu với một bản chốt.
- Khi `sap()` chạy, tiến trình con `tu_thu` bị SIGKILL nhưng trình duyệt nó mở có thể thành mồ côi trên máy Claude (`chay.js:178`). Chưa đo.
- 14 / 16 / 18 không có đột biến chạy tới nhánh hỏng của `soSau` (trang_thai đã ghi CHƯA KIỂM). `HAN_TONG_PHUT` và O3 phần tăng không có ca hay đột biến (bảng vòng sửa 2 ghi "—"); cần nêu ở mục CHƯA KIỂM của báo cáo 7 mục.
- Số `--nhanh` 271 s, 25 tình huống · 15 đỏ và 20/20 BẮT là máy ghi trên `47d6042d`. Mình đã kiểm diff tới HEAD chỉ đổi `viec/`, nhưng không chạy lại.
- Kết luận A13: có căn cứ. `tu_chay/cong.js:322` đặt `timeout: 900000`. `kiem_tra_truoc_khi_giao.js` chỉ in ở cuối (`:1197-1214`), nên bị cắt giữa chừng thì không có dòng nào — khớp đầu ra cổng. Đo được ~17 phút và tổng 975 s > 900 s. `grep -c BANSAO1 kiem_tra_truoc_khi_giao.js` = 0, tức việc này không làm `npm test` lâu thêm. Chưa loại hẳn khả năng lệnh sập vì lý do khác trong cây tạm của cổng (cổng không in `r.error`) → chat kiểm `cong.yml` trên máy GitHub.

NGHIỆM THU:    5/6 mục có bằng chứng · mục thiếu: N2
- N1: `--nhanh` 271 s trên `47d6042d` (máy ghi).
- N2: chạy nút thật thì máy không làm được (Q2=A, "chưa tới bước"). Phần máy kiểm được (C2: "chỉ workflow_dispatch, không secrets") đang có lỗ — lỗi 1, 2.
- N3: T1/T1b xanh (mình chạy) + `tong_duyet.js:18-27`.
- N4a–e: 20/20 BẮT, có đối chứng (máy ghi).
- N5: diff rỗng (mình chạy).
- N6: A1/A2/A5 xanh (mình chạy).
- N6b: K1–K6 xanh (mình chạy).
- Báo cáo 7 mục, dòng SOÁT BẢO MẬT, HEAD ĐÃ KIỂM: chưa tới bước, không tính lỗi.

CHƯA SOÁT ĐƯỢC:
- Không chạy `dot_bien.py`, `--nhanh` / `--day-du` trọn, `npm test`, `cong.js`. Không chạy kịch bản 10–16, 18 trên HEAD.
- Không dựng lại gốc tối thiểu; chỉ suy từng ca từ code bài thử.
- Phép W3: chỉ đọc biểu thức, không chạy được (người gác chặn tệp thử vì có chữ khoá).
- Không chạy được nút GitHub thật; không đối chiếu mã ghim action.
- Không rà các nhánh `viec/*` song song.
- K1/K5/P1 đã soát: P1 — `git diff --name-only bc43ad4f HEAD -- server client tu_chay cong_cu/khop cong_cu/gia_lap package.json .github` RỖNG, cây sạch. Đường tiền: số mong vẫn lấy từ trọng tài (`dung.js:33-39` `tinhDon`; `14:37-38`; `18:50` `r.tong_giu` từ `chayMot`), không lấy từ máy chủ.
- K5 — các luồng hợp lệ qua điều kiện mới đều qua:
  - mẫu thật qua W2;
  - đường tuyệt đối / tương đối đứng ở gốc kho / tương đối đứng ngoài kho (A9) / nút GitHub `--ra tong_duyet` không bị từ chối;
  - `--day-du` 290 s, xa hạn 50 phút;
  - O3 hợp lệ ra phần tăng = 1.
  Rủi ro tương lai: một chữ "write" bất kỳ trong mẫu (vd tên bước) sẽ làm W2 đỏ oan.
- Đơn giản: W1 và W2 tự viết HAI cách đọc khối YAML khác nhau cho cùng một việc (LUAT §9.2 "hai nơi cùng làm một việc là lỗi phải gom"). Một hàm `khoi(ten)` dùng chung (bỏ chú thích, bỏ dòng trống, dừng ở dòng không thụt lề) kèm bộ biến thể kiểu W2b cho cả hai là đủ, và sửa luôn lỗi 1 từ gốc.
- Lần chạy của mình để lại trong scratchpad, ngoài kho: `/tmp/claude-0/s/771555978800/scratchpad/v3_17/`, `/tmp/claude-0/s/771555978800/scratchpad/w1.js`, `/tmp/claude-0/s/771555978800/scratchpad/w2.js`, `/tmp/claude-0/s/771555978800/scratchpad/w3.js`. Không sửa tệp nào trong kho, không commit.

BÀI HỌC:
- KHOÁ: mỗi phép đọc khối YAML của mẫu nút (W1, W2, và mọi phép sau này) đi qua MỘT hàm đọc khối dùng chung. Mỗi phép có bộ biến thể sai kiểu W2b (dòng trống, chú thích cột 0, khối thứ hai) và một đột biến riêng.
- KHOÁ: W3 chặn theo danh sách TRẮNG — phần máy đọc không chứa chữ `secrets` ở bất kỳ dạng nào, không chứa `github.token` — thay vì liệt kê ba cách viết.
- NGUYÊN TẮC (K4): vá một lỗ ĐỌC / PHÂN TÍCH ở một phép thì grep mọi phép khác trong cùng file dùng cùng cách đọc. Bài học của soát vòng 2 ("phép đọc khối YAML phải bỏ qua dòng trống") chỉ được áp cho phép bị nêu tên.
- NGUYÊN TẮC (K3): phép nhiều vế che chéo nhau thì mỗi vế cần một ca hoặc đột biến mà chỉ vế đó bắt được; không thì gộp về một vế.
- NGUYÊN TẮC (K4, lỗi 6 vòng 2): "so cả khi bước hỏng" chỉ có tác dụng nếu chỗ chứa số được gán TRƯỚC thao tác có thể ném. Đặt `man[...] = obj` ở đầu bước, không ở cuối.

Ghi chú: memory của kho trống, không dùng điều gì từ memory.
```

## Câu hỏi (23.12, sau soát vòng 3 — CHẶN, máy DỪNG theo LUAT §6.5 + skill bước 8)

**Q9 — cho máy làm vòng sửa 4 không?** Hết 3 vòng soát mà lần cuối còn 2 lỗi NẶNG thuộc mục Soát bảo mật của phiếu (không phải lỗi code chạy
thật — mẫu nút hiện tại ĐÚNG: chỉ `workflow_dispatch`, `contents: read`, không khoá; lỗ nằm ở PHÉP KIỂM canh mẫu đó, nếu sau này có người sửa mẫu):
- W1 (canh "chỉ chạy khi bấm nút") dừng đọc ở dòng trống → thêm `push` sau một dòng trống vẫn xanh.
- W3 (canh "không dùng khoá") chỉ bắt 3 cách viết → `secrets['…']`, `toJSON(secrets)`, `github.token` lọt.

**Đề xuất của máy (vòng sửa 4, chỉ trong `cong_cu/thu_BANSAO1.js`, `cong_cu/ban_sao/`, `viec/BAN-SAO-1/`):**
1. MỘT hàm đọc khối YAML dùng chung cho W1 + W2 (bỏ chú thích, bỏ dòng trống, dừng ở dòng không thụt lề); W1b bộ biến thể sai (dòng trống,
   chú thích cột 0, `pull_request_target`, `schedule`) + đột biến `VS-NUT-PUSH-SAU-DONG-TRONG`.
2. W3 theo danh sách trắng: phần máy đọc của mẫu không có chữ `secrets` (mọi dạng) và không `github.token`; W3b bộ biến thể + đột biến.
3. W2: mỗi vế một ca / đột biến riêng, hoặc gộp còn một vế (so bằng khối).
4. Lỗi nhẹ: `quay.js` gán `man['màn thu tiền']` đầu bước; `13_the_nap_gift_ma_bill.js` bọc `soSau` cho `phaiTra`; sửa câu "7 xanh đều ca phải
   KHÔNG" (W2b là ca tự thử phép); HUONG_DAN nói rõ quá 50 phút thì SẬP, không có trang, dán gì cho chat.
5. Chạy lại bài khung (đỏ trên gốc tối thiểu, `SỐ CA`), đột biến, `--nhanh`, `npm test -- --day-du`, cổng; soát bảo mật (`/soat-bao-mat`); báo cáo 7 mục.

Bạn chỉ cần trả lời: **"đồng ý vòng 4"** (máy làm đúng 5 điểm trên rồi dừng), hoặc nêu cách khác.

Trạng thái lúc dừng (HEAD `b5460e57` + commit ghi sổ này):
- Bài khung 63/0.
- Đột biến 20/20 BẮT.
- `--nhanh` 271 s (25 tình huống, 0 bước hỏng ở kịch bản 10–18).
- `npm test -- --day-du` PASS 252 · FAIL 0.
- Cổng lần 1 đỏ 4 dòng (truy nguyên ở trên: A20 chưa tới bước; A16 đã bổ sung; A13 do hạn 900 s của cổng trên máy mây).
- Chưa: soát bảo mật, báo cáo 7 mục, dòng HEAD ĐÃ KIỂM.

## Vòng sửa 4 (chủ quán đồng ý 24.12, phieu.md commit c7d9d975) — làm đúng các điểm Q9, chỉ trong Phạm vi Q9
Đồng bộ đầu lượt (bước 1): HEAD `30620c7f` = FETCH_HEAD `30620c7f` (chat đã ghép main 5193260a — KHUNG-GIO-2, đổi `tu_chay/cong.js` A13: trần
1800 s, báo rõ khi quá giờ). `git log --oneline -3`:
```
30620c7f Ghép main 5193260a8 vào viec/BAN-SAO-1 (chat POS bàn 52)
c7d9d975 PHIEU: BAN-SAO-1 — chủ quán trả lời câu hỏi (24.12)
5193260a Merge pull request #260 from pos-tuquyduong/viec/KHUNG-GIO-2
```

| Lỗi soát vòng 3 | Sửa (commit `d68c1209`, đổi tên đột biến `8db0ebae`) | Ca / đột biến |
|---|---|---|
| 1 NẶNG — W1 dừng ở dòng trống | `thu_BANSAO1.js`: MỘT hàm `khoiYaml` (bỏ chú thích, khoá cấp đầu có / không nháy, BỎ QUA dòng trống, dừng ở dòng không thụt lề) dùng cho W1 + W2; `chiBam`: đúng một khoá `on`, khoá con cấp đầu BẰNG `[workflow_dispatch]` | W1b (7 biến thể sai: push ngay sau / sau dòng trống / sau chú thích cột 0, pull_request_target, schedule, on một dòng, khoá `"on"` thứ hai; 1 biến thể đúng có dòng trống + chú thích) · VS-NUT-PUSH-SAU-DONG-TRONG, VS-NUT-PRT-SAU-CHU-THICH (✗ W1) · BV-DOC-KHOI-DUNG-O-DONG-TRONG, BV-W1-BO-DEM-KHOA-ON (✗ W1b) |
| 2 NẶNG — W3 chỉ 3 cách viết | `khongKhoa`: danh sách trắng trên NGUYÊN tệp — không chữ secret / token mọi dạng (mẫu hiện có 0 chữ đó) | W3b (6 biến thể: chấm, chỉ mục, toJSON, github.token, env GITHUB_*, sau dấu # trong chuỗi; 1 đúng) · VS-NUT-KHOA-CHI-MUC, VS-NUT-GITHUB-CHAM-TK (✗ W3) · VS-W3-BIEU-THUC-CU (đưa biểu thức cũ trở lại → ✗ W3b) |
| 3 nhẹ — vế W2 che chéo | W2 còn hai vế: khối BẰNG (qua `khoiYaml`) + đếm khoá `permissions` mọi mức = 1; BỎ vế "không chữ write" (đỏ oan khi tên bước có "write" — soát vòng 3 K5) | W2b mỗi vế ≥ 1 biến thể chỉ vế đó bắt (thêm quyền / sau dòng trống / khối thứ hai) + biến thể đúng "write log" · BV-W2-BO-DEM-PERMISSIONS (✗ W2b) · VS-NUT-THEM-QUYEN-GHI, VS-NUT-QUYEN-SAU-DONG-TRONG (✗ W2) |
| 4 nhẹ — `quay.js` gán `man[...]` cuối bước | gán `man['màn Bán hàng'] = g` và `man['màn thu tiền'] = thu` NGAY ĐẦU bước (K4: cả bước 1 cùng khuôn); đối tượng rỗng không sinh dòng (`khop/so.js:57-63, 84-86`) | — (CHƯA KIỂM: không đột biến làm bước hỏng giữa chừng) |
| 5 nhẹ — 13 `banO` mất `phaiTra` | `banO(…, tongMong)` bọc `t.soSau`: bước hỏng mà đã đọc "Phải trả" → so với tongMong trước khi lỗi ném tiếp; ba chỗ gọi G1/G2/G3 truyền NAP.khach_tra / THE.gia / GIFT.khach_tra. Rà K4 mọi `let` trong kich_ban: 11 (mã ghép), 13 G4 (noi chỉ gán sau khi máy chủ trả 200), 17 (id) — không mất số tiền | — (CHƯA KIỂM như trên) |
| 6 nhẹ — câu "7 xanh đều phải KHÔNG" | `bang_chung_do.txt` viết lại: 6 ca phải KHÔNG + 3 ca TỰ THỬ PHÉP (W1b, W2b, W3b) và đột biến chứng đỏ của chúng | — |
| 7 nhẹ — HUONG_DAN thiếu chuyện SẬP | đoạn "Khi bản sao SẬP": hạn 30 phút mỗi phần / 50 phút cả lệnh (`chay.js:68-80`), không có trang, chép ~20 dòng cuối bước "Chạy bản sao" dán cho chat | — |

Kiểm sau vòng sửa 4:
- `node cong_cu/thu_BANSAO1.js` trên HEAD: `BAN-SAO-1: 65 đạt · 0 hỏng`. Trên gốc tối thiểu: `9 đạt · 56 hỏng` (nguyên văn trong `bang_chung_do.txt`).
  Trên mốc cổng d290823e: `0 đạt · 1 hỏng`. `SỐ CA cong_cu/thu_BANSAO1.js: 65`.
- Đột biến (`python3 viec/BAN-SAO-1/dot_bien.py`, chạy trên `8db0ebae`) — nguyên văn:
```
ĐỐI CHỨNG 10_quay_cach_tra: hai lần đầu lệch — chạy lần 3: kb:10_quay_cach_tra[may_tinh] BƯỚC HỎNG Q5: thu tiền → màn Đã thanh toán, máy chủ ghi đơn · locator.waitFor: T | kb:10_quay_cach_tra[m…
ĐỐI CHỨNG 10_quay_cach_tra: hai lần cùng 16 cặp đỏ nền
ĐỐI CHỨNG 11_man_khach: hai lần cùng 9 cặp đỏ nền
ĐỐI CHỨNG 17_,tu_thu: hai lần cùng 7 cặp đỏ nền
ĐỐI CHỨNG 18_app_qua_cua_kh: hai lần cùng 6 cặp đỏ nền
ĐỐI CHỨNG mot_ngay: hai lần cùng 552 cặp đỏ nền
ĐỐI CHỨNG thu_BANSAO1: xanh
BẮT   BV-KHOA-BO-BOC-LISTEN — ✗ K1 · BẮT VS-KHOA-NGHE-MOI-HOST — ✗ K2 · BẮT BV-KHOA-BO-CHAN-CONNECT — ✗ K3
BẮT   VS-SO-MONG-BO-KHOA-LA — ✗ S7 · BẮT BV-SO-MONG-THANG-KHOP — ✗ S9
BẮT   BV-BO-TU-GOI-LAI-KHOA — ✗ K6a · BẮT BV-CON-BO-REQUIRE-KHOA — ✗ K6b
BẮT   VS-SO-VOI-TRONG-RA-CHO-QUA — ✗ A6 · BẮT BV-SO-VOI-KHONG-DOC-SOM — ✗ A7
BẮT   VS-NUT-THEM-QUYEN-GHI — ✗ W2 · BẮT VS-NUT-QUYEN-SAU-DONG-TRONG — ✗ W2
BẮT   VS-NUT-PUSH-SAU-DONG-TRONG — ✗ W1 · BẮT VS-NUT-PRT-SAU-CHU-THICH — ✗ W1
BẮT   VS-NUT-KHOA-CHI-MUC — ✗ W3 · BẮT VS-NUT-GITHUB-CHAM-TK — ✗ W3
BẮT   BV-DOC-KHOI-DUNG-O-DONG-TRONG — ✗ W1b · BẮT BV-W1-BO-DEM-KHOA-ON — ✗ W1b
BẮT   BV-W2-BO-DEM-PERMISSIONS — ✗ W2b · BẮT VS-W3-BIEU-THUC-CU — ✗ W3b
BẮT   BV-SO-VOI-KHONG-VAO-TRANG — ✗ K6c · BẮT BV-DUONG-TUONG-DOI — ✗ A9
BẮT   DB-MANKHACH-TONG — 11_man_khach · ✗ M1 quầy · Còn phải trả · màn khách đang thu 99.580đ · trọng tài 98.580đ
BẮT   DB-BILL-APP-DONG — 18_app_qua_cua_kh · ✗ A1 App · Giảm hạng · … · bill trong App 98.580đ · trọng tài …
BẮT   DB-LAM-TRON — 10_quay_cach_tra · ✗ Q1 quầy · Làm tròn · màn thu tiền 500đ · trọng tài −500đ
BẮT   DB-LAM-TRON-CHI-QUAY — 10_quay_cach_tra · ✗ Q1 quầy · Làm tròn · màn thu tiền 500đ · trọng tài −500đ
BẮT   DB-APP-KHONG-RA-DON — 18_app_qua_cua_kh · ✗ A2 App · đã trả mà không có đơn (phiên #2, mã AZ6Y7TF8Q)
BẮT   DB-BAO-CAO-NGAY — mot_ngay · ✗ D45 cả ngày · Báo cáo: tổng bán · báo cáo ngày 21.098.452đ · trọng tài 21.098.324đ
BẮT   BV-CON-MOI-TRUONG-GOC — 17_,tu_thu · BƯỚC HỎNG đọc báo cáo · không đọc được báo cáo tự thử (index.html rỗng / hỏng — bộ tự thử sập?)
Đột biến BAN-SAO-1: 28/28 BẮT
```
  (các dòng BAI gộp hai đột biến một dòng cho gọn; tên + phép bắt giữ nguyên văn. Q5 chập chờn lần thứ 4 — chỉ ở đối chứng trong bản chép, Phát hiện cũ.)

## Soát bảo mật
Bước 8b, `/soat-bao-mat` — subagent độc lập soát `git diff 5193260a HEAD` (phần riêng của việc; file từ main ghép vào không thuộc PR).
Số lỗ hổng trước lọc: 0 · sau lọc: 0 (không có gì để giao bước lọc). Báo cáo NGUYÊN VĂN:

# Soát bảo mật BAN-SAO-1: không tìm thấy lỗ hổng

Mình đã đọc toàn bộ thay đổi của việc này (`git diff 5193260a HEAD`), chỉ dùng git, đọc file và grep. Không chạy chương trình nào, không sửa file, không đọc `.env`.

## Phạm vi đã soát
- `cong_cu/ban_sao/chay.js`, `khoa.js`, `dung.js`, `quay.js`, `tong_duyet.js`, `tong_duyet.yml`
- `cong_cu/ban_sao/kich_ban/10–18`: grep tìm `env`, `exec`, `spawn`, `eval`, `innerHTML`, `fetch`, `readFile`, `writeFile`; đọc phần đầu của `16_mat_mang.js`
- `cong_cu/tu_thu/chay.js`: chỉ thêm `taoBo, KHUNG, MAT_KHAU, PIN_CHU` vào `module.exports` ở dòng cuối. Chỉ tiến trình nào `require` file này mới thấy được, không lộ ra mạng.
- `cong_cu/thu_BANSAO1.js` và `viec/BAN-SAO-1/dot_bien.py` là bài thử nên không tính (loại trừ 11). Grep thấy chúng chỉ chạy tiến trình con với môi trường đã lọc theo danh sách trắng (`thu_BANSAO1.js:31`), và tên biến Turso chỉ dùng với giá trị giả để thử cổng A1.
- `HUONG_DAN.md` và các file `.md` khác là tài liệu nên không tính (loại trừ 16).

## Từng điểm trong mục Soát bảo mật của phiếu
1. **Workflow mẫu `cong_cu/ban_sao/tong_duyet.yml`:** đúng như phiếu nói.
   - Chỉ chạy bằng `workflow_dispatch`, tức người có quyền ghi bấm tay.
   - `permissions: contents: read`, không dùng `secrets.*`, checkout đặt `persist-credentials: false`, các action đều ghim theo SHA.
   - Hai ô nhập `che_do` và `hat` được chuyển qua `env`, không chèn thẳng `${{ }}` vào `run:`. Chúng được kiểm trước khi dùng: `case` danh sách trắng `nhanh|day_du`, và `hat` chỉ nhận chữ số (`*[!0-9]*` → thoát 3). Khi gọi lệnh, biến được bọc trong dấu nháy. Vì vậy không có đường chèn lệnh.
   - Artifact tải lên chỉ chứa ảnh, HTML và nhật ký của kho tạm với dữ liệu giả.
2. **Chỉ nghe `127.0.0.1` (`khoa.js`):**
   - `net.Server.prototype.listen`: không ghi host thì ép về `127.0.0.1`; host lạ như `0.0.0.0` hay `::` thì ném lỗi `BAN_SAO_CHAN_MANG`. Nghe xong còn tự kiểm `address()`, sai thì thoát 3.
   - `net.Socket.prototype.connect`: nối tới đích nào ngoài `127.0.0.1`, `::1`, `localhost` thì bị huỷ.
   - `chay.js` tự gọi lại chính nó qua `--require khoa.js`, và mọi tiến trình con trong `con()` cũng chạy qua `--require KHOA`.
   - Trình duyệt Playwright đặt proxy chết `127.0.0.1:9` và chặn mọi yêu cầu không phải nội bộ (`nc.route(... laNoiBo ...)`).
3. **Không nối Turso / production:**
   - Kho dựng bằng `dungMay()` của `khop`, là kho tạm. Phần này đến từ main, không thuộc PR này.
   - `dung.js` có `UPDATE pos_users SET password = ?`, nhưng chỉ chạy trên `m.db` của kho tạm đó.
   - `MOI_TRUONG_GOC` là bản chụp `process.env` truyền cho tiến trình con. Nếu máy có biến máy thật thì cổng A1 của gia_lap (có sẵn) sẽ từ chối chạy. Biến môi trường và cờ dòng lệnh như `--may-chu` hay `--ra` thuộc loại tin cậy (tiền lệ 3).
4. **Không đọc `.env`:** grep thư mục `cong_cu/ban_sao/` không thấy `.env`, `dotenv`, `TURSO` hay `libsql`.
5. **Trang `tong_duyet.html`:**
   - Mọi chuỗi chữ (tên bước, lý do, dòng lệch, dòng tổng, tiêu đề, giờ chạy) đều qua hàm `thoat()`, hàm này thoát các ký tự `& < > "`.
   - `src` của ảnh là data URI JPEG do chính trình duyệt chụp, không có đầu vào từ ngoài.
   - Nguồn dữ liệu đều là đầu ra cục bộ của chính bộ công cụ, không có nguồn nào kẻ tấn công điều khiển được, nên không có XSS hay path traversal có thể khai thác.
6. **Đối chiếu tiền lệ của kho:** việc này không thêm webhook hay cửa nhận gọi mới. Webhook SePay chỉ được gọi bởi ngân hàng giả trên kho tạm, theo đường có sẵn của máy chủ. Việc này cũng không thêm đường tính tiền hay phân quyền nào, không thêm cách xác thực bằng mã ngắn, và không ghi khoá, PIN hay token thật vào nhật ký (`MAT_KHAU` và `PIN` là giá trị giả của bộ thử).

## Ghi chú, không tính là lỗ hổng
- `khoa.js` không chặn `dgram` (UDP) và không chặn tra DNS. Đây chỉ là lớp gia cố thêm cho công cụ chạy trên máy tạm, không có đầu vào từ ngoài nào kích hoạt được nên không có đường khai thác cụ thể (thuộc loại trừ 7). Độ tin cậy nếu coi là lỗ hổng: 2/10, không báo.

**Kết luận: Không tìm thấy lỗ hổng.**

Ghi nhớ: không có gì mới cần lưu. Bộ nhớ của kho trống, không thông tin nào trong báo cáo này lấy từ bộ nhớ.

SOÁT BẢO MẬT: ĐẠT

## Cổng (24.12)
Lần 2 — `node tu_chay/cong.js chay . 3a60084c^ HEAD viec/BAN-SAO-1` trên `812aa38f` (6 dòng cuối, nguyên văn):
```
· A13 bỏ chạy trùng `npm test` — bản --day-du của nó (lenh_kiem_day_du) chạy lại toàn bộ
· A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 928 s / trần 1800 s
· CẢNH BÁO A16: `cong_cu/thu_BANSAO1.js` chạy trên gốc in 1 ca ≠ 65 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
· CẢNH BÁO A16: `cong_cu/thu_KHOPTIEN1.js` chạy trên gốc in 1 ca ≠ 106 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✗ [A16] viec/BAN-SAO-1/bang_chung_do.txt thiếu dòng "SỐ CA tu_chay/thu_cong.js: <N>"
✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
Truy nguyên: `tu_chay/thu_cong.js` vào nhánh qua ghép main 5193260a (KHUNG-GIO-2) — chép bằng chứng (mốc ĐỎ 15 chỗ hỏng, HEAD 421 phép · 0) vào
`bang_chung_do.txt` (`f9a185f6`), không sửa bài. A13 nay có trần 1800 s (KHUNG-GIO-2): `--day-du` 928 s.

Lần 3 — cùng lệnh trên `f9a185f6`, đứng ở HEAD, cây sạch (nguyên văn):
```
· A13 bỏ chạy trùng `npm test` — bản --day-du của nó (lenh_kiem_day_du) chạy lại toàn bộ
· A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 868 s / trần 1800 s
· CẢNH BÁO A16: `cong_cu/thu_BANSAO1.js` chạy trên gốc in 1 ca ≠ 65 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
· CẢNH BÁO A16: `cong_cu/thu_KHOPTIEN1.js` chạy trên gốc in 1 ca ≠ 106 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
```

## Kiểm cuối (24.12, HEAD `812aa38f`, sau vòng sửa 4)
- `npm test -- --day-du`: `ĐẾM (không đoán):  PASS 254  ·  FAIL 0  ·  CẢNH BÁO 2` — hai cảnh báo ở file ngoài việc (packages.js:201 GET ghi; 6 chú thích số dòng ở
  server/kho/tinh.js, thu_P20, thu_P26c…), có từ trước.
- `node cong_cu/ban_sao/chay.js --nhanh`: `Bản sao: 25 tình huống · 16 đỏ · 265 s · KHÔNG ĐẠT`. So từng mục với lần `--nhanh` trước (nhanh3, `47d6042d`):
  khác DUY NHẤT `tu_thu:09_man_khach` (một bước). Kịch bản 10–18: 0 bước bấm hỏng, mọi bước có ảnh (30/14/30/11/10/7/9/5/7), "thiếu bằng chứng" 0;
  chỗ đỏ là dòng lệch số đã biết của khop (43 đơn · 8765 phép · 80; một ngày 100 đơn · 18478 phép · 104) — y như trước.
- Truy nguyên `tu_thu:09` (bộ tự thử CŨ, ngoài Phạm vi — việc chỉ thêm một dòng export): bước "chủ quán → Cài đặt Màn khách → Thu hồi" quá giờ ở
  `locator.fill`; ảnh chụp: nhân viên VẪN đăng nhập — bấm Đăng xuất chưa chuyển về trang đăng nhập (`AuthContext.jsx` logout chờ máy chủ trả lời
  rồi mới `navigate('/login')`). Đo: trong bản sao 2/4 lần đỏ (`--nhanh`, `--chi tu_thu` lần 1 đỏ; lần 2, 3 xanh — 7 đỏ cũ); chạy thẳng
  `node cong_cu/tu_thu/chay.js` trên HEAD: 09 xanh (50/57); trên cây mốc d290823e: 09 xanh (50/57). → chập chờn của bộ tự thử cũ khi máy bận, không do
  việc này (không file nào việc đổi nằm trên đường chạy của nó) — Phát hiện.

## Phát hiện (thêm 24.12)
- `cong_cu/tu_thu/kich_ban/09_man_khach.js` bước Thu hồi chập chờn trong bản sao (2/4): `dangXuat` (`cong_cu/tu_thu/chay.js:153-157`) bấm nút rồi đi
  tiếp, không chờ trang đăng nhập; logout của quầy chờ máy chủ. Đề xuất (việc sau): `dangXuat` chờ ô đăng nhập hiện. Ngoài Phạm vi — không sửa.
- Q5 (khách trả QR, kịch bản 10) chập chờn lần thứ 4, chỉ ở đối chứng trong bản chép của dot_bien (luật đối chứng lần 3 đã đỡ).
- Hạn A13 của cổng: đã được KHUNG-GIO-2 (ghép main 5193260a) nâng lên 1800 s và báo rõ khi quá giờ — Phát hiện 23.12 về hạn 900 s đã xong ở main.
- `thu_gia_lap.js` 106.8 s sát 80 % hạn 120 s (bộ kiểm cảnh báo 23.12, lần này không cảnh báo) — báo chủ quán, KHÔNG nới.

## Nghiệm thu — đếm từng mục (24.12, HEAD sau vòng sửa 4)
- N1 một lệnh dựng + chạy + ra Tổng duyệt: `node cong_cu/ban_sao/chay.js --nhanh` → `Bản sao: 25 tình huống · 16 đỏ · 265 s` + `tong_duyet.html` (770 kB, tự chứa ảnh);
  ca T1/T1b của thu_BANSAO1 (65/0). ✓
- N2 nút GitHub chạy + tải được trang: mẫu `cong_cu/ban_sao/tong_duyet.yml` (Q2 = A: chủ quán dán), canh bởi W1–W6 + W1b/W2b/W3b (xanh, 8 đột biến
  W bị bắt); cách bấm / tải ở HUONG_DAN mục 2–3. Chạy nút THẬT: CHƯA KIỂM (máy không đặt được tệp vào `.github/`). ◐ phần máy làm được: ✓
- N3 mỗi tình huống có ảnh + số: `--nhanh` kịch bản 10–18 mọi bước có ảnh (30/14/30/11/10/7/9/5/7), "thiếu bằng chứng" 0; khung bắt thiếu bằng chứng
  từng tình huống: ca T1/T1b/T1c. ✓
- N4 đột biến ĐỎ đúng chỗ: DB-MANKHACH-TONG (màn khách sai tổng → 11 · M1), DB-BILL-APP-DONG (bill App sai dòng → 18 · A1), DB-LAM-TRON +
  DB-LAM-TRON-CHI-QUAY (làm tròn sai → 10 · Q1), DB-APP-KHONG-RA-DON (App đã trả không ra đơn → 18 · A2), thêm DB-BAO-CAO-NGAY (một ngày · D45) —
  28/28 BẮT, có đối chứng. ✓
- N5 không đổi `server/` / `client/src/`; A1/A2 giữ; không `.env`; không Turso: `git diff --name-only bc43ad4f HEAD -- server client package.json
  cong_cu/khop cong_cu/gia_lap` rỗng (và so 5193260a: rỗng cả `tu_chay .github`); ca A1, A2, A5; soát bảo mật ĐẠT. ✓
- N6 `--nhanh` ≤ 15 phút: 265 s (4 phút 25 giây). `--day-du`: 290 s đo 23.12 (`daydu1`, trước vòng sửa 2; vòng 3–4 không đổi phần chạy song song —
  CHƯA đo lại sau vòng 4). ✓

## Báo cáo 7 mục

VIỆC:        BAN-SAO-1 — Bản sao Tổng duyệt (phần 1a): một lệnh + mẫu nút GitHub dựng bản sao đầy đủ trên máy tạm (POS thật trên kho tạm, ngân hàng /
             Ahamove / máy in giả), Playwright đóng nhân viên + màn khách, so mọi số với trọng tài KHOP-TIEN-1, một ngày bán giả, ra `tong_duyet.html`.
ĐÃ SỬA:      (chỉ file Phạm vi; 1.772 dòng mã trong cong_cu/ban_sao/ + thu_BANSAO1.js)
             - `cong_cu/ban_sao/khoa.js:21,41` — khoá mạng: listen ép 127.0.0.1, connect chỉ nội bộ; chay.js tự gọi lại qua `--require` khoá, mọi con cũng vậy.
             - `cong_cu/ban_sao/chay.js:40-53,68-80` — lệnh chạy: đọc / kiểm mốc `--so-voi` TRƯỚC khi dọn `--ra`, đường dẫn tuyệt đối khi tự gọi lại, hạn
               30 phút mỗi con / 50 phút cả lệnh (SẬP thoát 2), thoát 0/1/2/3.
             - `cong_cu/ban_sao/dung.js:49` `soSau` — so số đã đọc cả khi bước hỏng; `quay.js` `banDon` (vòng 4: gán `man[...]` ĐẦU bước), `soMong`/`soKhac`.
             - `cong_cu/ban_sao/tong_duyet.js` — trang tự chứa (ảnh JPEG nhúng, `thoat()` mọi chữ), so mốc, thiếu bằng chứng từng tình huống.
             - `cong_cu/ban_sao/kich_ban/10–18` — 9 kịch bản (cách trả, màn khách, hoàn huỷ, thẻ / nạp / gift / mã bill (vòng 4: `banO` bọc soSau), giờ
               vàng, hai người cùng bấm, mất mạng, đổi hộ, App qua cửa /api/kh).
             - `cong_cu/ban_sao/tong_duyet.yml` — mẫu nút: chỉ workflow_dispatch, `contents: read`, không khoá, action ghim SHA, đầu vào qua env + case.
             - `cong_cu/ban_sao/HUONG_DAN.md` — lời thường: chạy lệnh, bấm nút, dán mẫu trên điện thoại, khi SẬP (vòng 4).
             - `cong_cu/thu_BANSAO1.js` — bài khung 65 ca; vòng 4: `khoiYaml:235` một cách đọc khối YAML cho W1/W2, `chiBam:245`, `quyenDung:247`,
               `khongKhoa:250` (danh sách trắng), W1b/W3b.
             - `cong_cu/tu_thu/chay.js:257` — đúng một dòng export `taoBo` (Q4).
             - `viec/BAN-SAO-1/dot_bien.py` — 28 đột biến (BAI + KB), đối chứng hai lần (lần 3 khi lệch).
BÀI THỬ:     `cong_cu/thu_BANSAO1.js`: trên mốc d290823e → ĐỎ ở dòng chặn "chưa có cong_cu/ban_sao/" (0/1); trên gốc tối thiểu (hàm giả) → 9 đạt · 56 hỏng,
             9 xanh = 6 ca "phải KHÔNG" + 3 ca tự thử phép (đỏ bằng đột biến đưa phép cũ trở lại); sau khi làm → XANH 65 đạt · 0 hỏng. SỐ CA 65.
             Đột biến 28/28 BẮT (nguyên văn ở "Vòng sửa 4"). `npm test -- --day-du` PASS 254 · FAIL 0.
ĐÃ RÀ K4:    - grep cách đọc khối YAML trong thu_BANSAO1.js → 2 phép (W1, W2) → gom về MỘT `khoiYaml`; W3 so cả tệp.
             - grep `man\[` trong quay.js + kich_ban → 3 chỗ: 2 gán cuối bước → dời đầu bước; chỗ 3 (`màn kết thúc`) gán một lệnh, không mất số.
             - grep `^\s*let ` trong kich_ban → 19 chỗ; chỗ đọc số tiền trong bước rồi so sau bước: 13 `banO` (đã bọc), 14/16/18 (đã bọc vòng 2); 11, 13 G4,
               17 không mất số tiền.
             - Vùng ảnh hưởng (LUAT §9.1): việc KHÔNG đổi `server/`, `client/`, `tu_chay/`, `cong_cu/khop/`, `cong_cu/gia_lap/`, `package.json`, `.github/`
               (diff rỗng); không thêm bài vào `npm test` (`grep -c BANSAO1 kiem_tra_truoc_khi_giao.js` = 0); export thêm ở tu_thu/chay.js không đổi
               hành vi khi chạy thẳng (tự thử 50/57 như mốc).
CHƯA KIỂM:   - Nút GitHub THẬT (N2): chưa dán mẫu vào `.github/workflows/`; thời gian trên máy GitHub chưa đo; SHA của action chưa đối chiếu nguồn;
               upload-artifact v4.6.2 còn chạy node20.
             - Trạm in ESC/POS và App KH (phần 1b) — ngoài phiếu này (Q5).
             - Nhánh `viec/*` song song: `git ls-remote` bị người gác chặn — không rà được xung đột (đã ghép main tới 5193260a).
             - Nhánh hỏng của `soSau` ở quay / 13 / 14 / 16 / 18 và hạn `HAN_TONG_PHUT`: không có đột biến làm bước hỏng giữa chừng / quá hạn.
             - Q5 (kịch bản 10) và tu_thu 09 chập chờn trong bản sao — không dựng được đột biến tất định; ghi Phát hiện.
             - `--day-du` chưa đo lại sau vòng sửa 4.
GIT:         git log --oneline -2 (lúc kiểm cuối, trước commit ghi báo cáo này):
             f9a185f6 BAN-SAO-1: bằng chứng A16 cho tu_chay/thu_cong.js (vào nhánh qua ghép main 5193260a)
             812aa38f BAN-SAO-1: trang_thai — vòng sửa 4 (bảng sửa, đột biến 28/28) + soát bảo mật nguyên văn: ĐẠT
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học

SOÁT LẦN CUỐI: chat soát thay (LUAT §6.5 — sau vòng sửa 4 không gọi agent soát nữa; soát bảo mật ĐẠT)

## Bài học
Sự cố của việc (gom từ 3 vòng soát, người gác, lần làm lại):
- Soát vòng 1–3 bắt: khoá mạng chưa phủ lệnh chạy thật (K6); mốc `--so-voi` bị dọn trước khi đọc; mã sau bước có thể ném là mã chết; bằng chứng đỏ
  trên gốc rỗng làm nhóm sập ở hàm đầu; W2 rồi W1 cùng lỗ dòng trống (vá lỗ đọc ở một phép, quên phép kia); W3 liệt kê cách viết; số trên màn gán
  cuối bước.
- Người gác chặn 50 lần (nhật ký `.tu_chay_nhat_ky.jsonl`): B-PHANTICH 13, B-BIMAT-CHU 12 (cả TÊN đột biến có chữ khoá), B-CD-VITRI 7, CC-LA 6,
  B-MANOI 4, B-CHUONGTRINH 3, B-CD 2, SED-I 1, GIT-TUYCHON 1, GIT-LENH 1.
- Cổng đỏ A16 hai lần vì bài thử vào nhánh qua lần chat ghép main (thu_KHOPTIEN1, tu_chay/thu_cong) — mốc cổng có trước các việc đó.
- Phải dừng hỏi một lần (Q9) vì lỗi NẶNG ở vòng soát cuối.

KHOÁ:
1. (đã làm, trong Phạm vi) Mọi phép canh mẫu nút đọc khối YAML qua MỘT hàm `khoiYaml` (`cong_cu/thu_BANSAO1.js:235`) + bộ biến thể sai / đúng chạy
   qua chính phép (W1b, W2b, W3b) + đột biến đưa PHÉP CŨ trở lại (BV-DOC-KHOI-DUNG-O-DONG-TRONG, VS-W3-BIEU-THUC-CU). Lý do: lỗ dòng trống lặp hai
   vòng soát ở hai phép.
2. (đã làm, trong Phạm vi) W3 danh sách trắng trên nguyên tệp (`khongKhoa:250`) thay vì liệt kê cách viết. Lý do: liệt kê luôn sót (cú pháp chỉ mục,
   `github.<khoá>`).
3. (đề xuất NGOÀI Phạm vi, máy không làm) `tu_chay/cong.js` A16: bài thử đổi giữa mốc và head mà blob ở head BẰNG blob ở cha thứ hai của một commit
   ghép main trong nhánh → không đòi `SỐ CA` trong bằng chứng của việc; ca đỏ: nhánh ghép main có bài mới của việc khác → hiện cổng đỏ A16.
   Lý do: hai lần cổng đỏ (KHOP-TIEN-1, KHUNG-GIO-2) không do việc này.

NGUYÊN TẮC (đề xuất cho KHUON_LOI.md — ngoài Phạm vi, chat soát duyệt):
1. K4 — Đã gây: BAN-SAO-1 soát vòng 2 vá W2 (đọc khối dừng ở dòng trống), vòng 3 lộ W1 cùng lỗ cách 15 dòng. Dấu hiệu: vá một lỗ ĐỌC / PHÂN TÍCH
   (regex khối, tách dòng) ở một phép. Chặn: grep mọi phép trong file dùng cùng cách đọc, gom về một hàm trước khi vá.
2. K3 — Đã gây: W2 ba vế che chéo, gỡ một vế vẫn xanh. Dấu hiệu: phép có ≥ 2 vế nối `&&`. Chặn: mỗi vế một biến thể mà CHỈ vế đó bắt; không có thì
   gộp vế.
3. K4 — Đã gây: soSau bọc bước nhưng `man[...] = obj` gán cuối bước, số đọc được vẫn mất khi bước ném. Dấu hiệu: "so cả khi hỏng". Chặn: chỗ chứa số
   gán TRƯỚC thao tác đầu tiên có thể ném.

BỎ:
1. Q5 / tu_thu 09 chập chờn trong bản sao — chỉ khi máy bận, chưa dựng được đột biến tất định; ghi Phát hiện, theo dõi.
2. Đổi tên đột biến vì người gác chặn chữ khoá trong tên — một lần; đặt tên không dùng chữ khoá.

HEAD ĐÃ KIỂM: f9a185f6


## Chat ghép main + HEAD ĐÃ KIỂM: a118ae5d9 (24.12.2026)
Ghép main e054d9380 (MANKHACH-3) rồi 6d7ffd59a (KHO-IN-2) — không xung đột, không file chung với hai việc đó.
`npm test` trên 9c8803a5b (bản ghép e054d9380): PASS 248 · FAIL 1 (thu_NDAPI1 — môi trường máy chat) · CẢNH BÁO 2. Bản ghép thêm KHO-IN-2 chỉ đổi file của KHO-IN-2;
cổng `cong-chay` GitHub chạy trọn trên HEAD này.
HEAD ĐÃ KIỂM: a118ae5d9

## Sửa "không có trình duyệt" (25.12 — phieu.md mục chat 25.12, commit 52fa14cf; PR #265 cổng GitHub đỏ 4 ca)
Đồng bộ đầu lượt: HEAD `52fa14cf` = FETCH_HEAD `52fa14cf`. `git log --oneline -3`:
```
52fa14cf PHIEU: BAN-SAO-1 — cổng GitHub đỏ 4 ca vì không có trình duyệt (tái hiện), giao máy sửa
3437dace BAN-SAO-1: trang_thai — chat ghép main 6d7ffd59a, HEAD ĐÃ KIỂM a118ae5d9
a118ae5d Ghép main 6d7ffd59a (KHO-IN-2) vào viec/BAN-SAO-1 (chat POS bàn 52)
```
Tái hiện trên máy: `PLAYWRIGHT_BROWSERS_PATH=<thư mục rỗng> node cong_cu/thu_BANSAO1.js` → `61 đạt · 4 hỏng` (K6b, K6c, A8, A9; A8/A9: "Bản sao: SẬP —
browserType.launch: Executable doesn't exist …"; K6b/K6c: lượt `--chi khop` sập trước khi con khớp tiền kịp ghi).

Nguyên nhân (`cong_cu/ban_sao/chay.js`, bản trước 53915e8d): `chay()` gọi `chromium.launch` NGAY ĐẦU, trước khi biết có kịch bản trình duyệt nào —
`--chi khop` / `mot_ngay` / lượt không khớp tình huống nào cũng đòi trình duyệt. Máy chạy cổng GitHub không cài trình duyệt (chỉ nút Tổng duyệt cài).

Chọn hướng (phiếu cho máy chọn): **mở trình duyệt khi CẦN** — `moTrinh()` mở lần đầu ở `chayKichBan` (có kịch bản) hoặc `boNen` (có ảnh nén vào
trang); `finally` chỉ đóng khi đã mở. Lý do: sửa đúng chỗ thừa, không đổi ý nghĩa ca nào, không thêm trình duyệt giả. `require('playwright')` giữ ở đầu
(nạp thư viện không cần trình duyệt — K6a vẫn nhận ra "thân" chay.js qua playwright đã nạp). K4: grep `chromium|launch(|require('playwright')` trong
`cong_cu/ban_sao/` + bài → MỘT chỗ mở (chay.js), đã xử lý; mẫu nút `tong_duyet.yml` vẫn cài trình duyệt (kịch bản cần).

Khoá (bài `cong_cu/thu_BANSAO1.js`, 66 ca): lượt K6 (`--chi khop`) và A8, A9 chạy với `PLAYWRIGHT_BROWSERS_PATH` = thư mục RỖNG trong thư mục tạm của
ca (`khongTrinhDuyet`) — máy nào cũng tái hiện máy cổng GitHub; ca mới **K6d** "không có trình duyệt: --chi khop không mở trình duyệt, chạy tới trang
(thoát 0/1, không SẬP)". K5: đường có kịch bản vẫn mở trình duyệt (chỉ dời thời điểm mở vào `chayKichBan`).

Kết quả:
- HEAD, môi trường thường: `BAN-SAO-1: 66 đạt · 0 hỏng`; HEAD, thư mục trình duyệt rỗng: `BAN-SAO-1: 66 đạt · 0 hỏng`.
- Mốc d290823e: `0 đạt · 1 hỏng`; gốc tối thiểu: `9 đạt · 57 hỏng` (K6d đỏ). `SỐ CA cong_cu/thu_BANSAO1.js: 66` (`bang_chung_do.txt`).
- Đột biến `chay.js` (gồm BV-MO-TRINH-DUYET-NGAY = đưa lỗi cũ trở lại) — nguyên văn:
```
ĐỐI CHỨNG thu_BANSAO1: xanh
BẮT   BV-BO-TU-GOI-LAI-KHOA — ✗ K6a tiến trình chạy thân chay.js (dựng máy chủ, trình duyệt) có khoá — chay.js tự gọi lại qua --require khoa.js
BẮT   BV-CON-BO-REQUIRE-KHOA — ✗ K6b tiến trình con (khớp tiền) có khoá — con() chạy qua --require khoa.js
BẮT   VS-SO-VOI-TRONG-RA-CHO-QUA — ✗ A6 --so-voi nằm trong --ra → thoát 3 "TỪ CHỐI … nằm trong --ra", mốc còn nguyên
BẮT   BV-SO-VOI-KHONG-DOC-SOM — ✗ A7 --so-voi không đọc được → thoát 3 "TỪ CHỐI" ngay, không dựng gì
BẮT   BV-MO-TRINH-DUYET-NGAY — ✗ K6d (K5) không có trình duyệt Playwright: --chi khop không mở trình duyệt, chạy tới trang (thoát 0/1, không SẬP)
BẮT   BV-SO-VOI-KHONG-VAO-TRANG — ✗ K6c --so-voi hợp lệ đi tới trang: ket_qua.json có co_moc, câu đầu trang nói "ĐỎ MỚI"
BẮT   BV-DUONG-TUONG-DOI — ✗ A9 (K5) đứng ngoài gốc kho, --so-voi / --ra tương đối → theo chỗ đứng: không TỪ CHỐI, thư mục kết quả ở chỗ đứng, không tạo trong kho
Đột biến BAN-SAO-1: 7/7 BẮT
```

Cổng lần 4 — `node tu_chay/cong.js chay . 3a60084c^ HEAD viec/BAN-SAO-1` trên `1530f2a1` (rút gọn): A13 `--day-du` 1097 s / trần 1800 s (xanh), rồi
```
✗ [A16] viec/BAN-SAO-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_ANHO2.js: <N>"
✗ [A16] viec/BAN-SAO-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_BANTHU1.js: <N>"
… (cùng dạng cho 28 bài nữa: thu_BAO1b, BAOMATPOS1, BAOMATPOS3, CANDUYET2, DANGNHAP2, DANHGIA1, GIAODIEN2, GIAODIEN4b, GONMENU2, HOANTIEN2,
   HUYLIEN2, KHOIN1, KHOIN2, KHOPTIEN2, KHOSUALOAT1, LAMLAI1, LAMMOI1, MANKHACH3, NDAPI1, NHATKYCAIDAT1, NHUCAU1, QUET2, QUET2b, QUYENRA1,
   QUYENTHEM1, TANGTAY1, TRAMGON1, TRAMHOC2)
✗ CỔNG ĐỎ (CHẠY) — 30 lý do
```
Truy nguyên: 30 bài là của MANKHACH-3 / KHO-IN-2 / các việc main khác, vào nhánh qua ghép main `6d7ffd59a`; mốc `3a60084c^` có trước chúng nên cổng coi
là bài "đổi" của việc này. KHÔNG chép 30 dòng SỐ CA của việc khác vào bằng chứng việc này (không phải bằng chứng của việc). Cổng GitHub `cong-chay` so
với main và chỉ đỏ `thu_BANSAO1`. Chạy lại với mốc = main đã ghép `6d7ffd59a`: `git merge-base --is-ancestor 6d7ffd59a HEAD` đúng; `git diff --name-only
6d7ffd59a HEAD` = `viec/BAN-SAO-1/**`, `cong_cu/ban_sao/**`, `cong_cu/thu_BANSAO1.js`, `cong_cu/tu_thu/chay.js` — đúng Phạm vi. Đề xuất cho chat (cùng
Bài học KHOÁ 3 ngày 24.12): cổng `chay` của máy lấy mốc = main ghép gần nhất khi nhánh đã ghép main.

Cổng lần 5 — `node tu_chay/cong.js chay . 6d7ffd59a HEAD viec/BAN-SAO-1` trên `1530f2a1`, đứng ở HEAD, cây sạch (nguyên văn):
```
· A13 bỏ chạy trùng `npm test` — bản --day-du của nó (lenh_kiem_day_du) chạy lại toàn bộ
· A13 `node kiem_tra_truoc_khi_giao.js --day-du`: 1067 s / trần 1800 s
· CẢNH BÁO A16: `cong_cu/thu_BANSAO1.js` chạy trên gốc in 1 ca ≠ 66 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
```
`npm test`: chạy trong A13 của cổng (bản `--day-du` của bộ kiểm, 1067 s, xanh — cổng bỏ chạy trùng `npm test`).
CHƯA KIỂM: cổng GitHub `cong-chay` trên PR #265 sau sửa (chat chạy lại); `--nhanh` trọn sau sửa (lượt có kịch bản mở trình duyệt ở `chayKichBan` — chưa
chạy lại trọn).

HEAD ĐÃ KIỂM: 1530f2a1


## Chat ghép main 196cf8a2f + HEAD ĐÃ KIỂM: e8a107b60 (25.12.2026)
Ghép main 196cf8a2f (SUA-TIEN-1) — không xung đột; dist dựng lại không đổi. `thu_BANSAO1` không trình duyệt (PLAYWRIGHT_BROWSERS_PATH rỗng): 66 · 0.
`npm test` trên e8a107b60: PASS 250 · FAIL 1 (thu_NDAPI1 — môi trường máy chat) · CẢNH BÁO 2.
HEAD ĐÃ KIỂM: e8a107b60
