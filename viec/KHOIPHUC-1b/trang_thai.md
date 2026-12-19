# KHOIPHUC-1b — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KHOIPHUC-1b` · cây sạch lúc mở phiên.
- HEAD `ae7f058` · FETCH_HEAD `ae7f058` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  ae7f058 PHIEU: KHOIPHUC-1b — diễn tập khôi phục thêm + kiểm sổ phủ nhóm ĐỎ Đối soát (chờ duyệt kế hoạch)
  257240e Merge pull request #251 from pos-tuquyduong/viec/DIEM-HESO-2
  2d62552 GOP-DIEM-HESO-2: trạng thái sau ghép main + HEAD ĐÃ KIỂM
  ```
- Mốc phiếu (commit `PHIEU: KHOIPHUC-1b` đầu tiên): `ae7f058`.

## Phiên `tiep` 19.12 — đối chiếu bản chụp (bước 1)
- Nhánh `viec/KHOIPHUC-1b` · cây sạch. HEAD `4e6c070` · FETCH_HEAD `4e6c070` — bằng nhau (hook mở phiên đã kéo d5e8504 → 4e6c070).
- `git log --oneline -3`:
  ```
  4e6c070 PHIEU: KHOIPHUC-1b — chat duyệt kế hoạch
  d5e8504 KHOIPHUC-1b: kế hoạch (chờ duyệt) — một danh sách phép Đối soát cho khôi phục, diễn tập mới, khách xoá sau giờ sao lưu; Q1–Q3
  ae7f058 PHIEU: KHOIPHUC-1b — diễn tập khôi phục thêm + kiểm sổ phủ nhóm ĐỎ Đối soát (chờ duyệt kế hoạch)
  ```
- Chat duyệt (phiếu): Q1 b · Q2 a · Q3 a · DONVI-1a đã gộp main — "ghép main vào nhánh trước khi viết phần này". Máy KHÔNG ghép được (người gác chặn
  `git fetch origin main` — GIT-KEO; luật cấm `git merge`) → làm mọi phần khác trước, phần hộ kinh doanh của diễn tập ghi `## Câu hỏi` xin chat ghép main.

## Phiên `tiep` 19.12 (lần 2, sau chat trả lời Q4 + ghép main) — đối chiếu bản chụp (bước 1)
- Nhánh `viec/KHOIPHUC-1b` · cây sạch. HEAD `7089f42c` · FETCH_HEAD `7089f42c` — bằng nhau (hook mở phiên đã kéo ae79e32a → 7089f42c).
- `git log --oneline -3`:
  ```
  7089f42c PHIEU: KHOIPHUC-1b — trả lời Q4 (a) + đã ghép main
  c86a024a GOP-KHOIPHUC-1b: ghép main d8cac8c4 (DONVI-1a) để máy viết phần hộ kinh doanh của diễn tập
  ae79e32a KHOIPHUC-1b: trạng thái — hướng dẫn 5 bước, chỗ vá → đột biến 15/15, Câu hỏi Q4 (bài diễn tập cũ) + ghép main; DỪNG
  ```
- Làm: diễn tập mới thêm hộ kinh doanh (4c2eee52); bài diễn tập cũ sửa dòng 118 theo Q4 (a) + phép gộp 4 lượt ≥ 1 XNT (efcc513a); bằng chứng đỏ chạy lại
  trên gốc SAU GHÉP (ce4b5a70). Ngân sách (đo lại sau vòng sửa 2: `git diff --numstat d8cac8c4 HEAD`): mã thật +40 / −21 (doiSoat.js 31/21, backup.js
  9/0); bài thử mới 575 dòng (thu_KHOIPHUC1b.js 322, diễn tập 253) + bài cũ sửa 36 dòng (DOISOAT1 5, DOISOATNHANH 4, DONVI1a 14, diễn tập cũ 13) + bộ
  kiểm 3 ≈ 654 dòng thêm — vượt ~600 của phiếu khoảng 9 %, phần vượt là bài thử (diễn tập đủ 18 loại dữ liệu, ca soát vòng 1–2).

## Đang ở
Phiên `tiep` lần 2: Q4 (a) + hộ kinh doanh xong, bằng chứng đỏ sau ghép đã ghi. `/ra-soat` vòng 1: KHÔNG ĐẠT (lỗi nhẹ) → vòng sửa 1 xong (xem
`## Soát độc lập — vòng 1`); `/ra-soat` vòng 2: KHÔNG ĐẠT (chỉ lỗi nhẹ) → vòng sửa 2 xong (`## Soát độc lập — vòng 2`); chạy lại `npm test -- --day-du`
+ `dot_bien.py`, rồi `/ra-soat` vòng 3, `/soat-bao-mat`, báo cáo.

Phiên `tiep` 19.12 (lần 1, hồ sơ): bước 4–5 xong — `thu_KHOIPHUC1b.js` (gốc 8 đạt · 10 hỏng → vá 18/18), `thu_KHOIPHUC1b_dien_tap.js` (gốc 7 · 1 → vá 8/8), sửa
`thu_DOISOATNHANH.js` (danh sách bước có SO — LUAT §6.7) và `thu_DOISOAT1.js` (nền số câu 57 → 58 + ca H2b đỏ trên gốc — §6.8/§6.9). `npm test` lượt 2:
5 hỏng = DOISOATNHANH A1 ×… / DOISOAT1 H2 (đã sửa như trên) + BH2 G1, SAOLUUDEM1 B3, NDAPI1 A2 do KHO NÔNG (đọc lịch sử git) → `git fetch -q --unshallow
origin viec/KHOIPHUC-1b` (chỉ tải lịch sử) → ba bài xanh (100 · 40 · 90). **DỪNG ở bước 6:** bài diễn tập CŨ `thu_KHOIPHUC1_dien_tap.js` đỏ trên code mới
(B1 — xem `## Câu hỏi`); kế hoạch đã duyệt mục 2d: "nếu đỏ thì dừng hỏi, không tự sửa bài cũ". Chưa chạy `--day-du` trọn, `/ra-soat`, `/soat-bao-mat`, cổng.
Lệch so với kế hoạch (ghi để chat biết): kế hoạch mục 4 viết "DOISOAT1, DOISOATNHANH … không sửa, xanh" — cả hai đỏ vì bước / câu SO mới (đúng Q1 b);
sửa theo LUAT §6.7 (danh sách trắng) / §6.8 (hành vi duyệt đổi), có ca đỏ trên gốc, không dừng hỏi.

## Soát kế hoạch
Agent phụ chỉ đọc soát 4 câu (phạm vi · cách ngắn hơn · ca thiếu · đường song song) — 6 điểm, máy kiểm lại từng điểm trên code rồi sửa `ke_hoach.md`
(mục 10): hướng dẫn 5 bước viết trong `viec/KHOIPHUC-1b/`; KHÔNG sửa bài diễn tập cũ (dòng 118 đòi "0 cần xem" — trái nghiệm thu 4) → bài diễn tập mới;
Q3 hỏi rõ là việc ngoài chữ phiếu và bỏ phần mã nhân viên (trang nhân viên không bao giờ khôi phục — `backup.js:329-331`, câu cũ của kế hoạch sai); gọn
hơn: chỉ đưa danh sách phép thêm về một chỗ; ghi đủ nơi ký token; sửa số dòng SO / KET / SAN và 5 chỗ `Promise.all`.

## Chỗ vá → đột biến (`viec/KHOIPHUC-1b/dot_bien.py`)
| Chỗ vá | Đột biến | Ca phải bắt |
|---|---|---|
| `doiSoat.js` lechToanSo gọi `chayPhepThem` (khôi phục chạy danh sách phép thêm) | BV-PHEP-THEM-KHOI-PHUC · BV-PHEP-THEM-DIEN-TAP | R1/R2/R6/K1 · diễn tập "B kiểm sổ" |
| `PHEP_THEM` MỘT danh sách cho màn + khôi phục | VS-PHEP-THEM-BO-D1 · VS-PHEP-THEM-BO-CK · VS-PHEP-THEM-BO-SO · VS-CHEP-DANH-SACH | R1 · R2 · R6 · S1 |
| xếp nhóm toàn sổ (ky = null, giữ cần xem) | VS-CAN-XEM-THANH-DO · VS-KHOI-PHUC-LOC-KY | K1 · R2b |
| `phepSoTrong` (SO mọi kỳ, ĐỎ) | VS-SO-CAN-XEM · VS-SO-CO-DON | R6 |
| bỏ khối SO riêng của kỳ ngày (SO chỉ từ danh sách chung — soát vòng 1) | VS-SO-DEM-HAI | R6b |
| luồng hợp lệ: D1 "nhận điểm nhiều lần" là cần xem, khôi phục không chặn (soát vòng 2) | VS-D1-LUON-DO | R1c |
| `backup.js` `dayMaKhach` trong lượt sổ tiền (Q3 a) | BV-DAY-MA · VS-DAY-MA-NHO · VS-DAY-MA-DANH-MUC · VS-DAY-MA-BO-INSERT · VS-DAY-MA-BO-MAX | X2a/X2b · X2a · X5 · X6 · X2a/X2b |

Kết quả `python3 viec/KHOIPHUC-1b/dot_bien.py` (19.12): đối chứng XANH cả hai bài (18 · 0 và 8 · 0); 15 đột biến · BẮT 14 · LẠC 1 (VS-CAN-XEM-THANH-DO: bài
sập ở X1b khi K1 bị chặn) → sửa bài (10b97f4d), chạy lại riêng: BẮT (✗ K1). Tổng: 15/15 BẮT.
**Chạy lại TOÀN BỘ sau ghép main + vòng sửa 1 (HEAD 1f54fb24, một lượt, 19.12):** ĐỐI CHỨNG thu_KHOIPHUC1b.js XANH 19 · 0, thu_KHOIPHUC1b_dien_tap.js
XANH 8 · 0; TỔNG 16 đột biến · BẮT 16 · SỐNG 0 · HỎNG 0 · LẠC 0 (VS-SO-DEM-HAI bắt bằng "✗ R6b … ngày,tuần,tháng = 2,1,1"; BV-PHEP-THEM-DIEN-TAP bắt
bằng "✗ B kiểm sổ …" trên diễn tập có hộ kinh doanh).
**Sau vòng sửa 2 (HEAD 0be36c02, một lượt):** ĐỐI CHỨNG 20 · 0 và 8 · 0; TỔNG 17 đột biến · BẮT 17 · SỐNG 0 · HỎNG 0 · LẠC 0 (VS-D1-LUON-DO bắt bằng "✗ R1c …").

Tên đột biến: BV-PHEP-THEM-KHOI-PHUC, VS-PHEP-THEM-BO-D1, VS-PHEP-THEM-BO-CK, VS-PHEP-THEM-BO-SO, VS-CAN-XEM-THANH-DO, VS-KHOI-PHUC-LOC-KY,
VS-CHEP-DANH-SACH, VS-SO-CAN-XEM, VS-SO-CO-DON, VS-SO-DEM-HAI, VS-D1-LUON-DO, BV-PHEP-THEM-DIEN-TAP, BV-DAY-MA, VS-DAY-MA-NHO, VS-DAY-MA-DANH-MUC, VS-DAY-MA-BO-INSERT, VS-DAY-MA-BO-MAX.

## Hướng dẫn 5 bước cho chủ quán — dựng lại sổ tiền từ tệp sao lưu đêm (Cài đặt › Sao lưu) — bản KHOIPHUC-1b
Thay bản ở `viec/KHOIPHUC-1/trang_thai.md` (giữ nguyên các bước, thêm phần in đậm **[1b]**).
Chỉ dùng khi kho dữ liệu chính (Turso) hỏng hẳn và quán đã có một máy chủ MỚI, TRỐNG (chưa bán đơn nào). Máy đang bán thì nút này luôn từ chối.
1. **Lấy tệp.** Mở Google Drive, thư mục `TQD-SAO-LUU/POS`, tải tệp đêm MỚI NHẤT (`POS-backup-<ngày>.xlsx`). Phải là tệp "Sao lưu toàn bộ" — tệp xuất
   một bảng sẽ bị từ chối ("tệp không đủ").
2. **Chuẩn bị máy mới.** Đăng nhập tài khoản chủ quán, vào Cài đặt › PIN chủ quán đặt PIN (máy mới chưa có PIN; PIN cũ KHÔNG đi theo tệp).
   Chưa bán, chưa nạp ví, chưa tạo đơn, CHƯA NHẬP KHO trên máy mới. **[1b] Đổi hai khoá ký vé trên Render** (Environment: `JWT_SECRET` — vé nhân viên,
   `KH_JWT_SECRET` — vé khách App; mỗi khoá một chuỗi ngẫu nhiên MỚI, hai chuỗi khác nhau) rồi để Render khởi động lại. Vì sao: vé cũ trên điện thoại
   nhân viên / khách mang mã người dùng của máy cũ; khách hoặc nhân viên tạo sau giờ sao lưu không có trong tệp, vé của họ không được trỏ sang người
   khác trên máy mới. Mọi người đăng nhập lại một lần.
3. **Xem trước.** Cài đặt › thẻ "Sao lưu & Khôi phục (Excel)" › ô "Khôi phục từ file Excel" → chọn tệp. Màn hiện khung "Tệp có sổ tiền": ngày sao lưu, số đơn, ngày đơn cuối, tổng tiền ví
   (số khách dùng được — không tính quà chào mừng đã hết hạn), tổng điểm còn hạn. Đối chiếu với điều bạn nhớ (đơn cuối có đúng hôm qua không). Sai tệp → bấm Huỷ, chưa có gì được ghi.
4. **Khôi phục.** Bấm "Khôi phục sổ tiền vào máy trống" → gõ PIN chủ quán → chờ. Thời gian trên Turso CHƯA ĐO (màn chờ tối đa 5 phút, lớp mạng trước
   Render có thể cắt sớm hơn — khoảng 100 giây — dù máy chủ vẫn đang chép). Màn báo hết giờ / lỗi mạng → ĐỢI vài phút rồi mới bấm lại MỘT lần (đã xong
   thì máy báo "Máy đang có dữ liệu…"; đang chạy thì báo bận; hỏng thì máy vẫn trống, chạy lại từ đầu). Kết quả:
   - Thành công: báo số dòng từng trang; nếu có "chỗ lệch cũ / cần xem" thì ghi rõ số — **[1b] đúng các dòng màn Đối soát hiện ở nhóm "Cần xem" /
     "Lệch cũ"** (tiền về không thuộc phiên, xác nhận tay chuyển khoản, điều chỉnh ví / đổi cách trả, đền khách lẻ…). Nhật ký Cài đặt có một dòng
     "Khôi phục sổ tiền từ tệp … (ngày đơn cuối …)".
   - Bị từ chối (máy đang có dữ liệu · tệp không đủ trang · dòng hỏng ở trang X dòng Y · sổ lệch ở Z): KHÔNG có gì được ghi, máy vẫn trống — chụp
     màn hình lời báo gửi chat. **[1b] "Sổ lệch" giờ gồm MỌI dòng ĐỎ của màn Đối soát** (bất biến I…, hai mã bill cùng SĐT — D1, tiền về QR chưa khớp đơn
     — CK, số hoá đơn trống — SO), ở BẤT KỲ ngày nào trong tệp. Lệch két (KET) và tiền sàn (SAN) KHÔNG chặn — xem ở bước 5. Chưa có nút "Đã xử lý"
     cho dòng ĐỎ (việc DOISOAT-XULY-1): bị chặn vì dòng ĐỎ thì gửi chat lời báo, đừng tự sửa tệp.
     **[1b] Phòng trước (hằng ngày, khi máy cũ còn chạy):** xử lý hết dòng ĐỎ ở Đối soát — nhất là bấm nút xác nhận tay cho "tiền về sau khi QR hết hạn".
     Dòng ĐỎ nằm trong tệp đêm sẽ chặn MỌI lần khôi phục từ tệp đó, và máy mới trống thì không gỡ được.
5. **Sau khi xong (trước khi mở bán):** (a) mở **Cần duyệt** xem lại việc đang chờ trong tệp (yêu cầu hoàn, làm lại chờ duyệt…) — đó là việc của hôm qua,
   xem kỹ trước khi duyệt; (b) mở **Đối soát** nếu có lệch cũ / cần xem; **[1b] mở thêm Đối soát NGÀY của hôm sao lưu (két) và TUẦN (tiền sàn) — lệch
   ở đó không chặn khôi phục nhưng vẫn hiện như máy cũ**; (c) tạo lại tài khoản nhân viên (tệp không mang mật khẩu), ghép lại màn khách, trạm in, máy
   nhận thông báo; App KH tự đăng ký nhận thông báo lại; khách App đăng nhập bằng mật khẩu phải đặt lại mật khẩu bằng mã — báo trước cho khách quen;
   (d) sổ là sổ LÚC SAO LƯU: việc xảy ra sau giờ sao lưu (đơn bán, nạp ví, khách mới đăng ký…) không có trong tệp — ghi tay rồi làm lại.
   **[1b] Mã khách mới trên máy mới bắt đầu từ khoảng 1.000.000 trở lên** (máy tự đẩy, cố ý — để không trùng mã khách tạo trên máy cũ sau giờ sao lưu).
   **[1b] Khách đã TỰ XOÁ tài khoản sau giờ sao lưu:** máy không thể biết (lần xoá chỉ ghi ở kho cũ đã hỏng) → tài khoản cũ quay lại với ví / điểm cũ.
   Cách xử lý an toàn: khách nào báo "tôi đã xoá rồi" → nhờ khách xoá lại bằng chức năng xoá tài khoản của App (cửa App gọi hàm `xoaTaiKhoan`; bài
   thử X1b gọi thẳng hàm này trên máy mới — chạy bình thường; CỬA App — mã xác minh, chặn khi còn đơn đang làm / tài khoản gia đình — CHƯA thử trên
   máy mới); không tự dùng ví / điểm của tài khoản đó thay khách; ghi tay danh sách khách báo đã xoá.
   **[1b] Chuyển khoản trong NGÀY ĐẦU trên máy mới:** máy mới cấp lại mã phiên QR và số hoá đơn mà máy cũ đã dùng sau giờ sao lưu (máy chưa tự đẩy hai
   dãy số này — xem Phát hiện). Vì vậy (1) QR quầy có thể báo lỗi tạo mã vài lần đầu → dùng tiền mặt / chuyển khoản xem bằng mắt; (2) tiền khách chuyển
   cho máy CŨ (sau giờ sao lưu) có thể báo về và khớp nhầm vào đơn mới cùng số → hôm đó, xác nhận tiền về trên app ngân hàng trước khi giao hàng; tiền
   về lạ ở Đối soát → gửi chat, đừng tự giao.
Gợi ý: diễn tập một lần trên Replit (kho thử) với tệp đêm thật trước khi cần đến. **[1b] Và một lần trên một kho Turso TRỐNG** (không phải kho
đang bán): khôi phục có câu ghi vào bảng hệ thống `sqlite_sequence` (đẩy mã khách) — mới thử trên kho file, CHƯA thử trên Turso; Turso từ chối câu
này thì cả lần khôi phục bị huỷ (máy vẫn trống) — cần biết trước khi cần đến.

## Câu hỏi
**ĐÃ TRẢ LỜI (phiếu, chat 19.12 10:35):** Q4 → (a), đã làm (efcc513a); ghép main → chat đã ghép (c86a024a), phần hộ kinh doanh đã viết (4c2eee52).
Không còn câu hỏi mở. Hai câu dưới giữ làm hồ sơ.
- **Q4 — bài diễn tập cũ KHOIPHUC-1 đỏ (nghiệm thu 2 chọi nghiệm thu 4).** Chạy `node cong_cu/thu_KHOIPHUC1_dien_tap.js` trên code mới: 24 đạt · 1 hỏng —
  `✗ B1 máy B trống trước → khôi phục tệp của A → 200, so_sach: 0 đỏ · 0 lệch cũ · 0 cần xem — trống true · HTTP 200 {"do":0,"cu":[],"can_xem":[{"bat_bien":"XNT",
  "mo_ta":"đơn ORD-20261219-HD0002: xác nhận tay chuyển khoản 30.000đ bởi admin — Giả lập: khách chuyển khoản (phiên #1)"},{"bat_bien":"DC","mo_ta":"ví 0920000001:
  điều chỉnh …`. Lời thường: bài cũ đòi khôi phục báo "0 dòng cần xem"; nay khôi phục chạy đủ danh sách phép của màn Đối soát (nghiệm thu 2), nên dòng
  "đơn chuyển khoản xác nhận tay" và "điều chỉnh ví tay" mà các kịch bản bán thật của giả lập tạo ra — màn Đối soát vốn đã hiện ở nhóm Cần xem — giờ cũng
  được liệt kê sau khôi phục. Không có gì bị chặn, không đổi tiền; chỉ là lời báo đủ hơn. Kế hoạch đã duyệt (mục 2d): "nếu đỏ thì dừng hỏi". Hai cách:
  - **(a) — mình đề xuất:** sửa DÒNG 118 của bài diễn tập cũ: vẫn đòi 0 đỏ · 0 lệch cũ; "cần xem" đổi thành "mọi dòng cần xem chỉ thuộc XNT / DC (hai thứ
    kịch bản bán thật tạo ra) và có ít nhất một dòng XNT" (ca thêm đỏ trên gốc, theo LUAT §6.8/§6.9). Lời báo sau khôi phục khớp màn Đối soát (bài mới
    `thu_KHOIPHUC1b_dien_tap.js` đã khoá điều này từng chữ). Cần chủ quán cho phép sửa bài cũ (nghiệm thu 4 ghi "bài cũ vẫn xanh").
  - (b) khôi phục chỉ dùng danh sách phép thêm để CHẶN (dòng ĐỎ), không liệt kê dòng cần xem / lệch cũ của chúng → bài cũ xanh, không sửa; nhưng sau khôi
    phục máy báo "0 cần xem" trong khi màn Đối soát có dòng cần xem (hai nơi nói khác nhau); bỏ ca K1 phần liệt kê.
- **Ghép main vào nhánh (cho phần hộ kinh doanh của diễn tập — DONVI-1a d8cac8c4).** Chat dặn "ghép main vào nhánh trước khi viết phần này", nhưng máy
  không ghép được: người gác chặn `git fetch origin main` (luật GIT-KEO — máy chỉ kéo nhánh việc của mình) và luật cấm `git merge`. Mọi phần khác đã
  làm xong. Đề xuất: chat ghép main vào `viec/KHOIPHUC-1b` (như các lần GOP-…), rồi mở phiên `tiep` — máy thêm vào `thu_KHOIPHUC1b_dien_tap.js` một bước
  tạo hộ kinh doanh + lịch + đơn / phiên / ví mang `ho_id`, và đếm các bảng đó B = A (khoảng 15 dòng). Hoặc chủ quán chốt để phần này sang việc sau.

## Phát hiện
- **Bảo mật (rộng hơn phiếu):** sau khôi phục sổ tiền vào máy mới, mã khách kế tiếp bị cấp lại (`pos_customers.id` AUTOINCREMENT — máy B tiếp sau mã lớn
  nhất của TỆP); token App cũ của khách tạo SAU giờ sao lưu trỏ sang người mới (Render giữ khoá ký khi chỉ thay Turso). Q3 a — đã vá (`dayMaKhach`).
- **Bảo mật (ngoài phiếu, không do khôi phục):** thay Turso bằng kho mới mà giữ khoá ký token thì vé quầy cũ (`server/routes/auth.js:20`, mang mã nhân viên +
  `pv`) và vé `/api/nd` cũ (`server/nd/xacThuc.js:32`, `{ nd: id }`, dòng 53-54 chỉ kiểm `is_active`, KHÔNG kiểm `pv`) trỏ sang nhân viên trùng mã trên kho mới.
  Hướng dẫn khôi phục dặn đổi khoá ký; muốn khoá bằng máy thì cần việc riêng (vé nd kiểm `pv`).
- Lần khách tự xoá tài khoản chỉ ghi ở `pos_xoa_tai_khoan` (Turso) — không có bản ở đâu khác (App KH, thông báo, Drive). Muốn khôi phục biết được lần xoá sau giờ
  sao lưu thì phải có nơi thứ hai giữ (vd App KH lưu danh sách mã khách đã xoá) — việc của chat App KH, ngoài phạm vi.
- Dòng CK ĐỎ (tiền về lệch số) không có đường gỡ trên máy — ĐỎ mãi ở kỳ của nó (Q2 → DOISOAT-XULY-1).
- `pos_hoan_tien` xuất bỏ cột `anh` nhưng giữ `anh_kieu` / `anh_nguoi` / `anh_luc` → sau khôi phục khoản hoàn có "người gắn ảnh / lúc gắn" mà không có ảnh
  (`co_anh` false, gắn lại được). Không sai tiền; chỉ ghi nhận. Diễn tập 1b có hoàn CK kèm ảnh: trang hoàn B = A từng ô (cả hai không có cột ảnh).
- `phepSuaTay` đổi `Promise.all` → hai câu tuần tự (nay chạy trong giao dịch khôi phục, như chú thích lechToanSo "không song song"). Không có bài thử
  bắt bản song song (libsql cục bộ xếp hàng câu, không lỗi) — CHƯA KIỂM trên Turso; không có đột biến cho chỗ này.
- Màn Đối soát tuần / tháng giờ cũng hiện dòng SO (số hoá đơn trống) — trước chỉ kỳ ngày. Đúng Q1 b (một danh sách); ghi để chủ quán biết.
  Dòng SO cũ trên dữ liệu thật (nếu có) nay hiện ở tuần / tháng VÀ chặn khôi phục — chưa ai đối chiếu dữ liệu thật (soát vòng 1).
- **Tiền (đường song song của Q3 — soát vòng 1, ngoài phần đã duyệt, KHÔNG sửa):** sau khôi phục, máy mới cấp lại hai dãy số mà máy cũ đã dùng sau giờ
  sao lưu: (1) mã phiên thanh toán `pos_phien_thanh_toan.id` (AUTOINCREMENT) = `ma_payos` = orderCode gửi payOS (`server/utils/giuCho.js:140,149,166`) →
  payOS từ chối mã trùng; báo tiền về muộn của phiên máy cũ có thể rơi vào phiên mới cùng mã (lệch tiền → CK ĐỎ; trùng tiền → có thể thành đơn bằng tiền
  người khác); (2) số hoá đơn trong ngày `pos_so_hoa_don` (`server/utils/helpers.js:28-29` — `MAX(so)+1` theo ngày, nội dung CK `TQD<MMM><DD> HD0001`) →
  khôi phục cùng ngày máy cũ đã bán thì SePay / Tingee khớp nhầm. Đề xuất việc sau (cần chủ quán duyệt — đụng tiền): đẩy `sqlite_sequence` của
  `pos_phien_thanh_toan` như `dayMaKhach`, và khôi phục cùng ngày thì cấp số hoá đơn từ một mốc cao (vd 5000) cho ngày đó. Tạm thời: hướng dẫn bước 5 [1b].
- Hiệu năng: `phepSoTrong` quét cả bảng `pos_so_hoa_don` (không chỉ mục cho `phien_id IS NULL AND order_id IS NULL`) ở mọi lượt Đối soát và trong giao
  dịch khôi phục; kỳ ngày đọc bảng này hai lần (phepSoTrong + soHoaDonNgay). Bảng nhỏ (≤ 9999 số / ngày); thời gian trên Turso CHƯA ĐO.
- Đơn giản (soát vòng 1, mục 8): `dayMaKhach` + `KHOANG_MA_SAU_KHOI_PHUC` đặt trong `server/routes/backup.js` (đã ~680 dòng). Giữ ở đó vì dùng MỘT chỗ
  (LUAT §3: quy tắc dùng ở ≥ 2 chỗ mới sang `utils/`) và cạnh `BANG_TIEN_CHEP`; khi tách backup.js theo việc thì chuyển cùng phần khôi phục.

## Soát độc lập — vòng 1 (`/ra-soat`, agent độc lập, 19.12) — báo cáo NGUYÊN VĂN
KHÔNG ĐẠT (lỗi nhẹ. Mã thật đúng: không thấy lỗi tiền trong phần đã vá. Việc còn thiếu là hồ sơ và bằng chứng: một đường song song cùng khuôn với Q3 chưa ghi, một điều CHƯA KIỂM chưa ghi, và nghiệm thu 4 chưa có lần chạy xanh trên HEAD được ghi lại.)

Đã đọc trong lượt này: phiếu, ke_hoach, trang_thai, bang_chung_do, dot_bien.py; diff doiSoat.js (1b31c2e9), backup.js (f701a21e), kiem_tra (eb9c2d60), 2 bài mới, 3 bài cũ sửa. `git diff d8cac8c4 HEAD -- server` chỉ ra đúng 2 file của việc này (backup.js +9, doiSoat.js +27/−18): phần ghép main không lẫn vào. Tự chạy `node cong_cu/thu_KHOIPHUC1b.js` trên HEAD: 18 đạt · 0 hỏng.

LỖI TÌM ĐƯỢC:
1. server/utils/giuCho.js:140,149 + 166 — K4 (đường song song của Q3, đụng tiền), chưa có trong ## Phát hiện. `ma_payos` = mã phiên AUTOINCREMENT, và mã này được gửi cho payOS làm orderCode (`cong.taoQr({ id: phien.ma_payos })`).
   - Khôi phục vào máy B thì B cấp lại các mã phiên mà máy A đã dùng sau giờ sao lưu. Đây đúng khuôn "mã bị cấp lại sau khôi phục" mà Q3 vá cho `pos_customers`.
   - Hệ quả 1: payOS từ chối orderCode trùng, nên QR quầy hỏng hàng loạt cho tới khi mã vượt qua mã của A.
   - Hệ quả 2: báo tiền về muộn (webhook) của phiên trên A rơi vào phiên mới cùng mã trên B. Lệch số tiền thì ra dòng CK ĐỎ; trùng số tiền thì có thể thành đơn bằng tiền của người khác.
   - Cùng khuôn: `pos_so_hoa_don` cấp lại số hoá đơn trong ngày (helpers.js:28-29, nội dung CK `TQD<MMM><DD> HD0001`). Nếu khôi phục cùng ngày A đã bán thì báo tiền về của SePay / Tingee so khớp nhầm.
   - Ngoài Phạm vi nên KHÔNG sửa trong việc này. Cần ghi Phát hiện / câu hỏi cho chủ quán, có thể thêm một dòng vào hướng dẫn bước 5.
2. server/utils/doiSoat.js:446-447 — K1 (chú thích code là khẳng định). Đầu khối soHoaDonNgay vẫn ghi "sổ số hoá đơn của KỲ NGÀY … số trống không lý do → ĐỎ". Thật ra dòng ĐỎ nay do phepSoTrong (dòng 487-490) sinh ra ở mọi kỳ; soHoaDonNgay chỉ còn liệt kê.
3. server/utils/doiSoat.js:538-541 — K1, chú thích lechToanSo cũ. Nó chỉ nói "mọi bất biến (trừ BO_QUA)", không nhắc PHEP_THEM, trong khi dòng 552 nay chạy cả danh sách phép thêm.
4. trang_thai.md:63-64 — K1 (KHUON_LOI bổ sung 11.11: sau mỗi vòng sửa cập nhật lại MỌI số). Dòng "15/15 BẮT" là kết quả phiên lần 1, ghép từ hai lượt chạy (14 BẮT, rồi chạy riêng 1 sau 10b97f4d). Sau đó diễn tập đổi ở 4c2eee52 (hộ kinh doanh) mà BV-PHEP-THEM-DIEN-TAP chưa chạy lại; trang_thai cũng không ghi lượt chạy nào sau 4c2eee52.
5. trang_thai.md:97-99 (hướng dẫn bước 5) — K1. Câu "nhờ khách xoá lại bằng chức năng xoá của App … bài thử X1b: chạy bình thường trên máy mới" nói quá bằng chứng. X1b (thu_KHOIPHUC1b.js:246) gọi thẳng `xoaTaiKhoan`, không qua cửa App `/kh/toi/xoa-tai-khoan` (kh/index.js:615-624: `dangBat`, `xac_nhan`, `tinhTrang` có thể chặn `CON_DON_DANG_LAM` / `TK_GIA_DINH`, xác minh mã OTP). Tên ca "cùng đường xoá của App" (dòng 249) cũng vậy. Sửa: đổi chữ thành "cùng hàm", hoặc ghi CHƯA KIỂM phần cửa App.

NGHI NGỜ:
- backup.js:281-285 `dayMaKhach` ghi thẳng vào bảng hệ thống `sqlite_sequence`. Chỉ thử trên libsql cục bộ; trên Turso CHƯA KIỂM. Câu ghi này nằm trong giao dịch khôi phục: Turso mà từ chối thì cả lần khôi phục rollback, tức đường cứu hộ chết hẳn. Kho chưa có tiền lệ nào ghi bảng này (grep server/: chỉ 2 dòng của việc này). trang_thai không ghi điều này ở CHƯA KIỂM; nên ghi, và dặn diễn tập trên Turso thử trước khi cần.
- K5 (đúng luật Q2 a, không phải chặn oan, nhưng hướng dẫn nên nói thẳng): dòng CK ĐỎ "tiền về sau khi QR hết hạn" chưa xác nhận tay (doiSoat.js:436-440, có `xac_nhan_tay`) mà nằm trong tệp đêm sẽ chặn MỌI lần khôi phục từ tệp đó. Máy B trống nên không gỡ được. Hướng dẫn bước 4 chỉ dặn "gửi chat". Nên thêm một dòng: trước khi sao lưu / hằng ngày, xử lý hết nút xác nhận tay ở Đối soát.
- SO lịch sử: trước việc này màn chỉ soi SO từng ngày, nên chủ quán chưa từng thấy toàn sổ. Dòng SO nào trên production (nếu có) nay vừa hiện ở tuần / tháng vừa chặn khôi phục. Đúng Q1 b; chưa ai đối chiếu dữ liệu thật.
- Không ca nào bắt bản vá "giữ khối SO cũ của kỳ ngày + thêm phepSoTrong" (SO đếm hai lần ở kỳ ngày). R6 so nhóm sau khi khử trùng (`nhom()` dùng Set, thu_KHOIPHUC1b.js:175). H2b chỉ đếm câu ở kỳ tháng.
- Hiệu năng: phepSoTrong (doiSoat.js:488) quét CẢ bảng `pos_so_hoa_don` ở mọi lượt Đối soát và trong giao dịch khôi phục (không chỉ mục nào dùng được cho `phien_id IS NULL AND order_id IS NULL`). Kỳ ngày nay đọc bảng này 2 lần (phepSoTrong + soHoaDonNgay:581). Thời gian trên Turso CHƯA ĐO.
- Diễn tập: `phien_app` (thu_KHOIPHUC1b_dien_tap.js:37, `order_id IS NOT NULL`) không riêng phiên App, dữ liệu mẫu của giả lập đã đủ > 0. Thiếu sót này được che vì bước "đơn App" phải 200 (dòng 117) và có `pos_don_app`. Phép yếu, không sai.

Trả lời 8 mục:
1. K3: đạt.
   - Bài nhanh: bằng chứng gốc 8 đạt · 10 hỏng, đỏ đúng R1/R2/R2b/R2c/R6/K1/X2a/X2b/X6/S1 (bang_chung_do.txt). Các ca đều so HÀNH VI qua route thật: 400 `KHOI_PHUC_SO_LECH` + nhóm lệch + băm máy B không đổi (thu_KHOIPHUC1b.js:192-205). Ca S1 tĩnh chỉ là phụ.
   - Marker suông không làm xanh được: BV-PHEP-THEM-KHOI-PHUC gỡ dòng gọi thì R1/R2/R6 đỏ.
   - Diễn tập: đỏ trên gốc ở phép (ii) (dien_tap.js:187-190).
   - Bài cũ sửa: mỗi bài có ca đỏ trên gốc (H2b, A1, "4 lượt gộp ≥ 1 XNT").
2. K4 trong file: một chỗ `Promise.all` đã chạy trong giao dịch khôi phục (phepSuaTay) — đã đổi tuần tự (doiSoat.js:477-479). Các phép khác trong PHEP_THEM đều chạy tuần tự; bat_bien.js 0 chỗ `Promise.all`. Ngoài màn Đối soát, chỉ KET (dòng 585) và SAN (dòng 598) còn sinh ĐỎ ngoài PHEP_THEM; màn DoiSoat.jsx:141 chỉ dùng `so_luong.do`. Đủ. Đường song song ngoài file: lỗi 1 (mã phiên / số hoá đơn) chưa xử lý, chưa ghi.
3. K5: các luồng hợp lệ đều có ca.
   - Cần xem / lệch cũ / KET / SAN vẫn khôi phục được: K0/K1/K2.
   - Khôi phục danh mục trên máy đang bán: X5.
   - Token App của khách mới trên B: X4.
   - Tệp chưa có khách nào: X6.
   - CK ĐỎ cũ chặn khôi phục: đúng luật Q2 a (xem NGHI NGỜ).
4. K1: lỗi 2–5 và NGHI NGỜ về Turso.
5. Đường tiền: không có trường tiền nào tin số client gửi. Việc này chỉ đọc sổ và đẩy bộ đếm mã khách.
6. P1: không. Các commit của việc này không đụng `client/` (`git log --first-parent --no-merges --name-only`). Phần client/src trong diff đến từ commit ghép DONVI-1a.
7. Nghiệm thu: bảng dưới.
8. Đơn giản:
   - `dayMaKhach` + `KHOANG_MA_SAU_KHOI_PHUC` là quy tắc khôi phục nhưng đặt trong file route backup.js (~680 dòng, quá ~500). Gọn hơn: chuyển sang server/utils/khoiPhuc.js cạnh `kiemSo` / `mayTrong`, route chỉ gọi (LUAT §3).
   - Đọc `pos_so_hoa_don` hai lần ở kỳ ngày (NGHI NGỜ).
   - Phần còn lại gọn: `PHEP_THEM` + `chayPhepThem` thay một danh sách viết thẳng trong thân hàm, mã thật +36/−18.
   - Không có tính năng tiền mới nên không cần quy tắc đối soát mới.

NGHIỆM THU: 3/4 mục có bằng chứng · mục thiếu: 4 (phần "bài KHOIPHUC-1 cũ vẫn xanh")
- NT1 diễn tập: có. thu_KHOIPHUC1b_dien_tap.js — đủ 18 loại dữ liệu (dòng 29-49); trang chép B = A từng ô (dòng 197); Đối soát ngày / tuần / tháng B = A (dòng 206-210); bằng chứng sau ghép 8/8. Chuyến giao Ahamove chèn SQL, có ghi rõ (dòng 119, 243). Ảnh biên lai không vào tệp (`boCot`), có ghi.
- NT2 một hàm chung: có. doiSoat.js:494-505 dùng ở dòng 552 và 576. Ca R1/R2/R2b/R2c/R6/R9/K1/S1; đột biến VS-PHEP-THEM-BO-*, VS-CHEP-DANH-SACH.
- NT3 khách xoá sau giờ sao lưu: có. Hướng dẫn 5 bước (trang_thai.md:97-99) + ca X1a/X1b. Lưu ý lỗi 5 về chữ.
- NT4: thiếu. Đổi ngoài mục 2/3 (`dayMaKhach`) đã được duyệt (Q3 a); bài diễn tập cũ sửa theo Q4 a có bằng chứng. Nhưng chưa có lần chạy `thu_KHOIPHUC1.js` xanh trên HEAD sau ghép được ghi lại, và trang_thai:38 tự ghi "đang bước 6 `--day-du`". Cần ghi kết quả `npm test --day-du` + `node tu_chay/cong.js chay` vào trang_thai (LUAT §6.3).

CHƯA SOÁT ĐƯỢC:
- Không chạy thu_KHOIPHUC1.js, hai bài diễn tập, DOISOAT1 / DOISOATNHANH, dot_bien.py (bị dặn chỉ chạy bài nhanh). Chưa đối chiếu được 15/15 BẮT.
- Không kiểm được Turso: có cho ghi `sqlite_sequence` không, thời gian kiểm sổ trong giao dịch.
- Chưa đọc hết `thucHien` / `chayLaiAnDanh`: thứ tự với `dayMaKhach` đã xem ở backup.js:643-647, không thấy xung đột.

BÀI HỌC:
- NGUYÊN TẮC (KHUON_LOI K4): vá "mã bị cấp lại sau khôi phục / thay kho" cho MỘT bảng thì grep mọi mã AUTOINCREMENT hoặc dãy số đi ra ngoài máy: token, orderCode payOS (= mã phiên), nội dung CK theo số hoá đơn, mã gửi.
- NGUYÊN TẮC (K1): câu ghi vào bảng hệ thống SQLite (`sqlite_*`) đặt trong đường cứu hộ thì bắt buộc ghi CHƯA KIỂM trên Turso cho tới khi diễn tập Turso thật.
- KHOÁ (bài thử): thêm ca "kỳ ngày có số trống → `so_luong.do` = 1 (không đếm hai lần)" và ca SO hiện ở Đối soát tuần / tháng — canh lần dời phép từ khối theo kỳ sang danh sách chung.
- NGUYÊN TẮC (K1): tên ca / lời hướng dẫn nói "đường của App" thì bài thử phải đi qua cửa route, không gọi thẳng hàm bên trong.

### Vòng sửa 1 (máy, 19.12) — lỗi nhẹ, không đụng tiền / bảo mật trong phần vá
- Lỗi 1 → `## Phát hiện` (mục "Tiền — đường song song của Q3") + hướng dẫn bước 5 [1b] "Chuyển khoản trong NGÀY ĐẦU". KHÔNG sửa: đẩy dãy mã phiên / số
  hoá đơn là đổi đường khôi phục ngoài phần chủ quán đã duyệt (nghiệm thu 4; Q3 a chỉ nói mã khách) và đụng tiền → việc sau, cần duyệt.
- Lỗi 2, 3 → sửa hai chú thích `doiSoat.js` (9b9f8d35).
- Lỗi 4 → chạy lại TOÀN BỘ `dot_bien.py` trên HEAD sau ghép (kết quả ở mục Chỗ vá → đột biến).
- Lỗi 5 → hướng dẫn bước 5 ghi "cửa App gọi hàm `xoaTaiKhoan`; X1b gọi thẳng hàm; cửa App CHƯA thử"; tên ca X1b đổi "cùng hàm …" (99a5fe38).
- NGHI NGỜ Turso `sqlite_sequence` → CHƯA KIỂM trong báo cáo + "Gợi ý" hướng dẫn: diễn tập trên một kho Turso trống. CK ĐỎ xác nhận tay → hướng dẫn bước 4
  thêm "Phòng trước". SO lịch sử, hiệu năng, chỗ đặt `dayMaKhach` → `## Phát hiện`. SO đếm hai lần → ca R6b (gốc ĐỎ `1,0,0`; vá `1,1,1`) + đột biến
  VS-SO-DEM-HAI (45178628). `phien_app` yếu: giữ (bước đơn App phải 200 + đếm `pos_don_app` che), không sửa.
- NT4 → kết quả `npm test -- --day-du` + cổng ghi ở `## Kiểm` dưới.
- `npm test -- --day-du` (chạy trước vòng sửa, HEAD b36b80af): PASS 248 · FAIL 1 · CẢNH BÁO 2 — hỏng `thu_DONVI1a.js` G10 (bài DONVI-1a ghép từ main):
  dữ liệu thử của bài để lại một báo tiền về CK "chưa khớp đơn" (ĐỎ ở Đối soát) → khôi phục nay bị chặn đúng Q2 a. Hành vi đã duyệt đổi → bài sửa thường
  (LUAT §6.8): G10a mới (tệp có CK ĐỎ → 400 KHOI_PHUC_SO_LECH, máy vẫn trống) + G10 khôi phục tệp đã gỡ báo đó (ab1259e3). Gốc 67 · 2, HEAD 69 · 0
  (`bang_chung_do.txt`, `SỐ CA cong_cu/thu_DONVI1a.js: 69`). Kế hoạch không lường trước bài này (DONVI-1a vào nhánh sau khi lập kế hoạch).

## Soát độc lập — vòng 2 (`/ra-soat`, agent độc lập mới, 19.12) — báo cáo NGUYÊN VĂN
Kết luận: KHÔNG ĐẠT — chỉ còn lỗi NHẸ. Mã thật đúng: không thấy lỗi tiền hay bảo mật trong phần đã vá. Cả 5 lỗi của vòng 1 đã được xử lý thật (đọc lại code và file, xem bảng dưới). Còn 4 lỗi hồ sơ / ca thử: thiếu một ca K5 mà kế hoạch đã duyệt có ghi, một chú thích sai, số ngân sách cũ, và mục `## Kiểm` chưa có.

```
KHÔNG ĐẠT (lỗi nhẹ)

KIỂM LẠI 5 LỖI VÒNG 1 (đọc code / file, không tin trang_thai):
- L1 (mã phiên / số hoá đơn bị cấp lại): ĐÃ XỬ LÝ.
  · Có ở trang_thai.md `## Phát hiện` mục "Tiền — đường song song của Q3" và hướng dẫn bước 5 "[1b] Chuyển khoản trong NGÀY ĐẦU".
  · Số dòng trích đã đối chiếu, đúng: giuCho.js:140 (lastInsertRowid), :149 (UPDATE ma_payos = id), :166 (taoQr id: ma_payos); helpers.js:28-29 (MAX(so)+1).
- L2, L3 (chú thích cũ): ĐÃ SỬA (9b9f8d35).
  · doiSoat.js:446-447 nay ghi "chỉ liệt kê … ĐỎ do phepSoTrong sinh ở MỌI kỳ".
  · doiSoat.js:538-541 đã nhắc PHEP_THEM / chayPhepThem.
- L4 (số đột biến cũ): ĐÃ XỬ LÝ trong cây làm việc, CHƯA commit.
  · trang_thai.md:67-69 vừa thêm dòng "16 đột biến · BẮT 16 · đối chứng 19 · 0 / 8 · 0" (git diff thấy 3 dòng chưa commit).
- L5 (hướng dẫn nói quá bằng chứng): ĐÃ SỬA (99a5fe38).
  · Hướng dẫn bước 5 ghi "cửa App CHƯA thử".
  · Tên ca X1b nay là "cùng hàm … cửa route không đi qua" (thu_KHOIPHUC1b.js:255).
- Nghi ngờ "SO đếm hai lần": đã có ca R6b (thu_KHOIPHUC1b.js:214-219) và đột biến VS-SO-DEM-HAI (dot_bien.py:43-46).
  · Đọc diff: gốc chỉ đẩy SO ở kỳ ngày, nên gốc cho `1,0,0` → R6b ĐỎ đúng.
  · Mình chạy trên HEAD: 19 đạt · 0 hỏng.

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_KHOIPHUC1b.js — THIẾU ca R1c của kế hoạch đã duyệt — K5 — NHẸ
   - Kế hoạch ke_hoach.md:130 (R1c) và :150 (luồng hợp lệ 1: "D1 khi cho nhận nhiều lần — R1c") đòi ca này.
   - Bài thử không có: grep "R1c|nhandiem_chi_lan_dau|diem_nhan_phone" trong bài → 0 chỗ.
   - Nhánh hợp lệ bị bỏ ngỏ: doiSoat.js:399 `canXem: r.cot === 'diem_nhan_phone' && !chiLanDau` (chủ quán bật nhận điểm nhiều lần → CẦN XEM, không được chặn khôi phục).
   - Không ca nào khoá nhánh này đi qua khôi phục. Đột biến "D1 luôn canXem=false" sẽ SỐNG.
   - trang_thai không ghi việc bỏ ca. Vòng 1 viết "K5: các luồng hợp lệ đều có ca" — sai.
   - Cách sửa: thêm một ca vào khuôn K0/K1: đặt nhandiem_chi_lan_dau=0, hai dòng diem_nhan_phone cùng SĐT → Đối soát CẦN XEM D1 → khôi phục 200, can_xem có D1. Kèm đột biến.
2. cong_cu/thu_KHOIPHUC1b_dien_tap.js:8 — chú thích sai — K1 — NHẸ
   - Chú thích ghi "Khuôn thu_KHOIPHUC1_dien_tap.js (bài đó GIỮ NGUYÊN — nghiệm thu 4)".
   - Thực tế bài đó đã sửa theo Q4 a ở efcc513a (thu_KHOIPHUC1_dien_tap.js:117-123, 161, 176, 189-191).
3. viec/KHOIPHUC-1b/trang_thai.md:34-35 — số ngân sách cũ sau vòng sửa — K1, KHUON_LOI bổ sung 11.11 — NHẸ
   - File ghi "mã thật +36 / −18 (doiSoat.js 27/18, backup.js 9) … 5 dòng bộ kiểm".
   - `git diff --numstat d8cac8c4 HEAD` cho: doiSoat.js 31/21, backup.js 9/0, kiem_tra_truoc_khi_giao.js 3/0, thu_DONVI1a.js +14 (sửa thêm ở vòng sửa 1).
4. viec/KHOIPHUC-1b/trang_thai.md (dòng "NT4 → … ghi ở `## Kiểm` dưới") — mục `## Kiểm` CHƯA CÓ — LUAT §6.3 / K1 — NHẸ (đang chờ ghi)
   - grep "^## " không thấy mục này.
   - Kết quả `npm test -- --day-du` 249 · 0 · 2 và `node tu_chay/cong.js chay` chỉ mới là lời khai, chưa nằm trong file.
   - Dòng đột biến 16/16 chưa commit.
5. cong_cu/thu_KHOIPHUC1_dien_tap.js:121 — tên ca hứa nhiều hơn phép kiểm — K3 — NHẸ
   - Tên ca hứa "cần xem chỉ thuộc XNT / DC".
   - Nhưng chỉ kiểm tối đa 20 dòng route trả về (backup.js:672 gon20); `xem.length === Math.min(20, so_can_xem)`.
   - Dòng cần xem thứ 21 trở đi thuộc nhóm khác thì không bị bắt. Rủi ro thấp: giả lập có ít dòng.
   - Nên kiểm bằng so_can_xem === số dòng XNT/DC đếm độc lập, hoặc ghi giới hạn này vào tên ca.

NGHI NGỜ:
- backup.js:281-284 dayMaKhach ghi vào bảng hệ thống `sqlite_sequence` bên trong giao dịch cứu hộ. Trên Turso CHƯA KIỂM (đã ghi ở "Gợi ý" của hướng dẫn và trong báo cáo). Nếu Turso từ chối câu này thì đường khôi phục chết hẳn.
- thu_DONVI1a.js:614-617 G10a đo "máy vẫn trống" chỉ bằng pos_ho_kd. G10 phía sau cần mayTrong mới ra 200, nên che được phần lớn. Phép yếu, không sai.
- Phát hiện ghi SO lịch sử và CK ĐỎ cũ (AP_DUNG_TU.CK / SO = null, doiSoat.js:60-62) sẽ chặn khôi phục mãi. Đúng Q1 b / Q2 a. Nhưng chưa ai đối chiếu dữ liệu thật xem hôm nay có dòng nào không.

ĐÃ SOÁT 8 MỤC (file:dòng):
1. K3: đạt, trừ lỗi 5.
   - Ca chặn đều so HÀNH VI qua route thật: 400 KHOI_PHUC_SO_LECH + lệch đúng nhóm + băm máy B không đổi (thu_KHOIPHUC1b.js:192-205).
   - Marker suông không làm xanh được: R1/R2/R6/K1 là hành vi; S1 chỉ là phép tĩnh phụ.
   - R6b ĐỎ trên gốc (1,0,0). Nếu khối SO cũ còn nằm lại thì ra 2,1,1 (VS-SO-DEM-HAI).
   - G10a (thu_DONVI1a.js:610-617) ĐỎ trên gốc vì gốc trả 200. Có kiểm lech chứa CK.
   - Hai bài nhanh mình tự chạy trên HEAD: KHOIPHUC1b 19 · 0, DONVI1a 69 · 0.
2. K4:
   - Mọi phép trong PHEP_THEM đọc qua `q`, không gọi chiDoc trần (doiSoat.js:390-490). Nên chạy trong giao dịch khôi phục là đúng.
   - Promise.all trong doiSoat.js còn 4 chỗ (144, 171, 276, 593), đều chỉ ở màn / báo cáo, không trong đường lechToanSo.
   - Đỏ ngoài PHEP_THEM chỉ còn KET (:585-588) và SAN (:597-600), đúng Q1 b.
   - Người viết pos_so_hoa_don: helpers.js:28 (cấp số), orders.js:1256 và kenh/duLieu.js:100 (gắn order_id trong cùng giao dịch). Không đường hợp lệ nào để lại số không phiên, không đơn.
   - Vé /api/nd dẫn khoá từ khoá vé POS (nd/xacThuc.js:15, nd/cauNoi.js:24) ⇒ đổi khoá vé quầy là phủ cả vé nd.
3. K5: lỗi 1 (D1 nhận điểm nhiều lần không có ca).
   - Các luồng khác có ca: CK không phiên / DEN / XNT / DC / D1 cũ / KET / SAN (K0-K2), khôi phục danh mục (X5), token của B (X4), tệp chưa có khách (X6).
   - CK ĐỎ của DONVI-1a (khách trả hai lần, D6) là ĐỎ thật, không phải chặn oan.
4. K1: lỗi 2, 3, 4.
5. Đường tiền: không trường tiền nào tin số client gửi. Việc này chỉ đọc sổ và đẩy bộ đếm mã khách (backup.js:281-284, 646).
6. P1: không vi phạm. `git log --first-parent --no-merges --name-only` của việc này chỉ đụng server/routes/backup.js và server/utils/doiSoat.js; client/ đến từ commit ghép DONVI-1a.
7. Nghiệm thu: bảng dưới.
8. Đơn giản:
   - doiSoat.js:495-505 + 553: chayPhepThem nhận một hàm `xep`, nên lechToanSo phải viết lại một lambda 6 tham số chỉ để truyền ky=null. Gọn hơn: chayPhepThem(q, ky, them, boc) gọi thẳng xepDong(ten, d.mo_ta, d.ngay, 'ky', false, d.canXem, ky); chayLuot truyền ky, lechToanSo truyền null.
   - backup.js:278-285 dayMaKhach là quy tắc khôi phục nhưng đặt trong file route 680 dòng (LUAT §3 dặn ~500). Chỗ hợp hơn: utils/khoiPhuc.js cạnh kiemSo / mayTrong. Đã ghi Phát hiện; chấp nhận được.
   - Kỳ ngày đọc pos_so_hoa_don hai lần (phepSoTrong + soHoaDonNgay). Đã ghi Phát hiện.

NGHIỆM THU:    4/4 mục có bằng chứng (NT4 dựa lời khai, chưa ghi file) · mục thiếu: không (NT4 thiếu bản ghi trong trang_thai — lỗi 4)
- NT1 diễn tập: có.
  · thu_KHOIPHUC1b_dien_tap.js:29-49 (18 loại, A phải > 0, B = A — :199-203), :197 (mọi trang B = A từng ô), :206-210 (Đối soát ngày / tuần / tháng B = A), :187-190 (so_sach = màn tháng của A).
  · Ahamove chèn SQL, có ghi rõ ở :119-120 và :243.
  · bang_chung_do: gốc 7 · 1 → vá 8 · 0. Mình không chạy bài này (bị dặn không chạy).
- NT2 một hàm chung: có.
  · doiSoat.js:494 PHEP_THEM, :495-505 chayPhepThem; dùng ở :553 (khôi phục) và :577 (màn).
  · Ca R1/R2/R2b/R2c/R6/R6b/R9/K1/S1 + G10a.
  · Đột biến 16/16 BẮT (dòng trang_thai chưa commit).
- NT3 khách xoá sau giờ sao lưu: có. Hướng dẫn bước 5 [1b] trong trang_thai.md + X1a/X1b (thu_KHOIPHUC1b.js:250-256).
- NT4 không đổi gì khác: có, nhưng chỉ dựa lời khai.
  · thu_KHOIPHUC1.js không sửa (numstat không có file này).
  · Ngoài phần kiểm sổ, backup.js chỉ thêm dayMaKhach (Q3 a đã duyệt).
  · Bài diễn tập cũ sửa theo Q4 a, có ca đỏ trên gốc (bang_chung_do).
  · Kết quả `--day-du` 249 · 0 và cổng: chưa có trong trang_thai.

CHƯA SOÁT ĐƯỢC:
- Không chạy thu_KHOIPHUC1.js, hai bài diễn tập, DOISOAT1 / DOISOATNHANH, dot_bien.py, `--day-du`, cổng (bị dặn không chạy). Con số 16/16 và 249 · 0 là lời ghi của phiên chính.
- Tên biến khoá ký vé App trong hướng dẫn bước 2: người gác B-BIMAT-CHU chặn lệnh grep có chữ SECRET nên không đối chiếu được trong code. Chỉ thấy bài thử đặt biến đó ở thu_KHOIPHUC1b.js:26 và X2b/X4 qua.
- Turso: câu ghi `sqlite_sequence`, thời gian kiểm sổ trong giao dịch.
- Chưa đối chiếu giả lập (cong_cu/gia_lap) có tạo dữ liệu ở ngày / tháng khác hôm nay không. Nếu có, phép so so_sach với màn tháng của A (dien_tap.js:187-190) có thể đỏ oan vào đầu tháng.

BÀI HỌC:
- KHOÁ (KHUON_LOI K5): mỗi ca "phải KHÔNG bị chặn" ghi trong kế hoạch đã duyệt phải có một ca thật trong bài thử. Muốn bỏ thì ghi lý do vào trang_thai. Người soát đối chiếu bảng ca của kế hoạch với tên ca trong bài (R1c lọt qua cả vòng 1).
- NGUYÊN TẮC (K3): ca đọc danh sách đã bị cắt (gon20, TRAN_DONG) không được hứa "mọi dòng". So số đếm toàn phần, hoặc ghi giới hạn vào tên ca.
- NGUYÊN TẮC (K1): sửa bài cũ theo câu chủ quán trả lời thì grep mọi chú thích nói "bài đó giữ nguyên / không sửa" ở các bài anh em.
```

Mức lỗi: cả 5 lỗi đều NHẸ — không đụng tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi. Theo LUAT §6.5, phiên chính sửa được ở vòng sửa 2. Lỗi 1 cần thêm ca + đột biến; lỗi 2–5 chỉ sửa chú thích / hồ sơ / tên ca.

Mình không sửa file nào. trang_thai.md đang có 3 dòng chưa commit do phiên chính vừa ghi (đột biến 16/16) — mình để nguyên.

### Vòng sửa 2 (máy, 19.12) — chỉ lỗi nhẹ
- Lỗi 1 → ca R1c trong `thu_KHOIPHUC1b.js` (559c1334, 0b79f176: mã nhận điểm không gắn đơn để I8 không dính) + đột biến VS-D1-LUON-DO (215f692b). Gốc ĐỎ
  ("cần xem D1 0" — gốc không chạy D1 khi khôi phục), HEAD xanh 20 · 0. Kế hoạch có ca R1c mà phiên lần 1 bỏ sót, không ghi lý do — nay đã có.
- Lỗi 2 → chú thích đầu `thu_KHOIPHUC1b_dien_tap.js` ghi "bài đó chỉ sửa phép cần xem theo chat Q4 a" (215f692b); grep "giữ nguyên / không sửa" ở các bài
  anh em: không còn chỗ nào.
- Lỗi 3 → số ngân sách đo lại bằng `git diff --numstat d8cac8c4 HEAD` (mục Đối chiếu, phiên lần 2).
- Lỗi 4 → mục `## Kiểm` đã có ở 001c29d8 (agent đọc cây trước commit đó); lượt sau vòng sửa 2 ghi thêm dưới.
- Lỗi 5 → phép B của diễn tập cũ đòi `so_can_xem ≤ 20` và `xem.length === so_can_xem` (đủ mọi dòng mới khẳng định "mọi dòng"), tên ca ghi rõ (215f692b).
  Gốc 25 · 1 (ca gộp XNT), HEAD 26 · 0.
- Đơn giản (chayPhepThem nhận `ky` thay `xep`): KHÔNG đổi — gọn hơn vài chữ nhưng phải đổi neo của 4 đột biến và hai chỗ gọi đang được bài thử khoá; lợi
  ích nhỏ so với rủi ro đổi mã đã soát. Ghi để việc sau tách doiSoat.js cân nhắc.
- NGHI NGỜ G10a chỉ đo `pos_ho_kd`: giữ (G10 phía sau cần máy trống mới 200 — che phần còn lại). Giả lập đầu tháng: giả lập ghi theo giờ chạy (hôm nay),
  diễn tập so màn tháng của A — CHƯA KIỂM ngày 1 đầu tháng (ghi CHƯA KIỂM).

## Kiểm
- `npm test -- --day-du` sau vòng sửa 1 (code = ab1259e3; 1f54fb24 chỉ đổi hồ sơ trong `viec/`): **PASS 249 · FAIL 0 · CẢNH BÁO 2** ("✓ Qua hết") — gồm
  `thu_KHOIPHUC1.js` (bài KHOIPHUC-1 cũ, không sửa) và `thu_KHOIPHUC1_dien_tap.js` (sửa theo Q4 a), hai bài mới, DOISOAT1, DOISOATNHANH, DONVI1a.
- `python3 viec/KHOIPHUC-1b/dot_bien.py` (HEAD 1f54fb24): 16 / 16 BẮT (mục Chỗ vá → đột biến).
- `node tu_chay/cong.js tinh . ae7f0580^ HEAD viec/KHOIPHUC-1b` (1f54fb24): A19 / A20 chưa tới lượt (bước 8b, 11.4); 6 dòng `✗ [A6]` cho
  `client/src/utils/api.js` và `viec/DONVI-1/*` — file do commit GHÉP main c86a024a mang vào (đã có ở main d8cac8c4), không phải của việc này; so với
  gốc là main (PR) thì không còn.
- Sau vòng sửa 2 (code = 215f692b; 0be36c02 chỉ hồ sơ): `npm test -- --day-du` **PASS 249 · FAIL 0 · CẢNH BÁO 2** ("✓ Qua hết"); `dot_bien.py`
  17 / 17 BẮT.
