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
`## Soát độc lập — vòng 1`); `/ra-soat` vòng 2: KHÔNG ĐẠT (chỉ lỗi nhẹ) → vòng sửa 2 xong (`## Soát độc lập — vòng 2`); vòng 3: KHÔNG ĐẠT (chỉ lỗi nhẹ)
→ vòng sửa 4 do máy làm (LUAT §6.5, `SOÁT LẦN CUỐI: chat soát thay`); `/soat-bao-mat` ĐẠT; báo cáo 7 mục + bài học ở cuối; DỪNG chờ chat soát.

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
| `dayMaKhach` không đổi mã / phiên khách CÓ trong tệp (Q3 a — vòng sửa 4) | VS-DAY-MA-DOI-PV | X3 |
| `backup.js` `dayMaKhach` trong lượt sổ tiền (Q3 a) | BV-DAY-MA · VS-DAY-MA-NHO · VS-DAY-MA-DANH-MUC · VS-DAY-MA-BO-INSERT · VS-DAY-MA-BO-MAX | X2a/X2b · X2a · X5 · X6 · X2a/X2b |

Kết quả `python3 viec/KHOIPHUC-1b/dot_bien.py` (19.12): đối chứng XANH cả hai bài (18 · 0 và 8 · 0); 15 đột biến · BẮT 14 · LẠC 1 (VS-CAN-XEM-THANH-DO: bài
sập ở X1b khi K1 bị chặn) → sửa bài (10b97f4d), chạy lại riêng: BẮT (✗ K1). Tổng: 15/15 BẮT.
**Chạy lại TOÀN BỘ sau ghép main + vòng sửa 1 (HEAD 1f54fb24, một lượt, 19.12):** ĐỐI CHỨNG thu_KHOIPHUC1b.js XANH 19 · 0, thu_KHOIPHUC1b_dien_tap.js
XANH 8 · 0; TỔNG 16 đột biến · BẮT 16 · SỐNG 0 · HỎNG 0 · LẠC 0 (VS-SO-DEM-HAI bắt bằng "✗ R6b … ngày,tuần,tháng = 2,1,1"; BV-PHEP-THEM-DIEN-TAP bắt
bằng "✗ B kiểm sổ …" trên diễn tập có hộ kinh doanh).
**Sau vòng sửa 2 (HEAD 0be36c02, một lượt):** ĐỐI CHỨNG 20 · 0 và 8 · 0; TỔNG 17 đột biến · BẮT 17 · SỐNG 0 · HỎNG 0 · LẠC 0 (VS-D1-LUON-DO bắt bằng "✗ R1c …").
**Sau vòng sửa 4 (HEAD 530db118, một lượt — KẾT QUẢ HIỆN HÀNH):** ĐỐI CHỨNG 21 · 0 và 8 · 0; TỔNG 18 đột biến · BẮT 18 · SỐNG 0 · HỎNG 0 · LẠC 0.

Tên đột biến: BV-PHEP-THEM-KHOI-PHUC, VS-PHEP-THEM-BO-D1, VS-PHEP-THEM-BO-CK, VS-PHEP-THEM-BO-SO, VS-CAN-XEM-THANH-DO, VS-KHOI-PHUC-LOC-KY,
VS-CHEP-DANH-SACH, VS-SO-CAN-XEM, VS-SO-CO-DON, VS-SO-DEM-HAI, VS-D1-LUON-DO, BV-PHEP-THEM-DIEN-TAP, BV-DAY-MA, VS-DAY-MA-NHO, VS-DAY-MA-DANH-MUC, VS-DAY-MA-BO-INSERT, VS-DAY-MA-DOI-PV, VS-DAY-MA-BO-MAX.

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

## Soát độc lập — vòng 3 (`/ra-soat`, agent độc lập mới, 19.12, vòng cuối) — báo cáo NGUYÊN VĂN
KHÔNG ĐẠT (chỉ còn lỗi NHẸ)

Nói gọn: phần mã máy chủ đúng. Mình không thấy lỗi tiền hay bảo mật trong `doiSoat.js` và `backup.js`. Cả 5 lỗi của vòng 2 đã được xử lý thật. Còn 3 lỗi nhẹ: (1) ca X4 của kế hoạch đã duyệt bị đổi sang thứ khác, nên luồng hợp lệ "khách CÓ TRONG TỆP vẫn dùng App" không có ca nào canh — cùng khuôn với R1c ở vòng 2; (2) một loại dữ liệu trong bài diễn tập mới mang tên hứa nhiều hơn câu đếm; (3) số đột biến trong `trang_thai.md` vẫn là số cũ (16, giờ có 17). Theo LUAT §6.5, việc tiếp theo là vòng sửa 4 do phiên chính làm.

```
ĐẠT / KHÔNG ĐẠT:  KHÔNG ĐẠT (lỗi nhẹ)

KIỂM LẠI 5 LỖI VÒNG 2 (đọc code / file, có chạy lại):
- L1 thiếu R1c: ĐÃ XỬ LÝ.
  · Ca ở cong_cu/thu_KHOIPHUC1b.js:222-237.
  · Mình chạy trên HEAD: 20 đạt · 0 hỏng.
  · Mình chạy trên gốc (server/ + cong_cu/gia_lap của main d8cac8c4, chép vào nháp, dùng --may-chu): 8 đạt · 12 hỏng.
    Có "✗ R1c … A xem [D1] đỏ [] · HTTP 200 · cần xem D1 0" — khớp bang_chung_do.txt.
  · Đột biến VS-D1-LUON-DO ở dot_bien.py:48. Neo khớp đúng 1 lần (mình kiểm số lần khớp neo của cả 17 đột biến: đều khớp, không chạy bộ).
- L2 chú thích bài diễn tập mới: ĐÃ SỬA. thu_KHOIPHUC1b_dien_tap.js:8 nay ghi "bài đó chỉ sửa phép cần xem theo chat Q4 a".
- L3 ngân sách: ĐÃ SỬA. trang_thai.md:34-36 khớp `git diff --numstat d8cac8c4 HEAD`:
  · mã thật 31+9 = 40 thêm / 21 bớt;
  · bài thử mới 322 + 253 = 575; bài cũ sửa 5+4+14+13 = 36; bộ kiểm 3;
  · tổng 654.
- L4 mục ## Kiểm: có từ 001c29d8 (git show xác nhận dòng 241); bản 1f54fb24 chưa có — đúng như vòng sửa 2 ghi.
- L5 tên ca B diễn tập cũ: ĐÃ SỬA. thu_KHOIPHUC1_dien_tap.js:120-123 đòi `so_can_xem <= 20 && xem.length === so_can_xem`; tên ca ghi "(≤ 20, đủ cả)".

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_KHOIPHUC1b.js:279-280 (X4) — luồng hợp lệ của kế hoạch đã duyệt không có ca — K5 — NHẸ
   - Kế hoạch đòi: ke_hoach.md:141 "X4 K5: khách CÓ TRONG TỆP đăng nhập lại (token ký trên B) / đọc ví → 200, ví = A".
     ke_hoach.md:155 luồng 6 "Khách trong tệp dùng App bình thường sau khôi phục — X4".
   - Bài làm khác: X4 thật ký token cho `moiB` — khách MỚI tạo trên B sau khôi phục (dòng 274) — và không so ví.
   - Không ca nào canh "khách trong tệp còn dùng được token / ví sau khi bộ đếm mã bị đẩy". Khách K duy nhất của tệp bị xoá ở X1b (dòng 269) trước X4.
   - trang_thai không ghi lý do đổi. Vòng 1 (trang_thai.md:199) và vòng 2 (:309) đều đọc nhầm X4 là đủ.
   - Đúng khuôn mà KHOÁ của vòng 2 nêu: đối chiếu bảng ca của kế hoạch với ca thật trong bài.
   - Sửa gọn: ngay sau K1, trước X1b (B2 còn K với SĐT thật), gọi `B2.goi('GET','/api/thu-kh',undefined,B2.kh.kyTokenKhach(kId))` → 200, id = kId.
     Rồi đọc `pos_wallets` của 0901000001 trên B2, phải bằng ví của A trong tệpK5 (60000, vì dòng DC có trong tệp).
     Cần một ca đỏ trên gốc theo A11 — X4 vốn xanh trên gốc, nên ghi là ca canh K5. Cài thêm đột biến gỡ vế đó (vd đẩy cả phien_so) để chứng minh ca BẮT.
2. cong_cu/thu_KHOIPHUC1b_dien_tap.js:37 — tên loại hứa nhiều hơn câu đếm — K3 — NHẸ
   - Tên: "phiên trả bằng tài khoản". Câu đếm: `pos_phien_thanh_toan WHERE order_id IS NOT NULL`, tức MỌI phiên có đơn.
   - Phiên CK xác nhận tay của giả lập (dòng XNT trong bằng chứng) đã làm số này > 0, dù phiên App có hỏng.
   - Hỏng thật thì vẫn bị bắt nhờ `hong('đơn App')` (dòng 117) và `don_app` (dòng 36). Nhưng phép này tự nó không canh gì.
   - Sửa: thêm `AND cach = 'tai_khoan'` (giuCho.js:32, donApp.js:59 CACH_TRA.vi).
3. viec/KHOIPHUC-1b/trang_thai.md:70-71 và :370 — số đột biến / đối chứng cũ sau vòng sửa 2 — K1 (KHUON_LOI bổ sung 11.11) — NHẸ (đang chờ ghi)
   - Hai chỗ vẫn ghi "TỔNG 16 đột biến · BẮT 16", đối chứng "19 · 0" và "16 / 16".
   - Thực tế: dot_bien.py có 17 đột biến (VS-D1-LUON-DO thêm ở 215f692b); bài nhanh giờ 20 ca.
   - Dòng tên ở :73-74 đã liệt kê 17 tên, nên trong cùng mục số lệch với tên.
   - Phiên chính nói đang chạy bộ đột biến và sẽ ghi. Phải cập nhật cả :70-71 lẫn `## Kiểm`, kèm `node tu_chay/cong.js chay` ĐẠT (LUAT §6.3 — hiện mới có `cong.js tinh`).

NGHI NGỜ:
- thu_KHOIPHUC1b_dien_tap.js:188 so `ssNhom(ss.can_xem)` (route lấy 20 dòng ĐẦU theo thứ tự lechToanSo rồi bài sắp xếp) với `nhom('can_xem').slice(0,20)` (sắp xếp rồi mới cắt 20).
  Quá 20 dòng cần xem thì hai bên lệch và ca đỏ oan. Hôm nay có 2 dòng nên chưa xảy ra.
- thu_KHOIPHUC1_dien_tap.js:121 `so_can_xem <= 20`: giả lập thêm kịch bản XNT / DC tới mức một lượt có > 20 dòng thì ca B đỏ oan, dù hành vi đúng. Tên ca đã ghi giới hạn, nên chấp nhận được.
- Kế hoạch có R3–R5 kèm "nhật ký 'cần xem 1'" (ke_hoach.md:134) — bài gộp vào K1, không kiểm dòng nhật ký Cài đặt (backup.js:649-650).
  CK "hai cổng / tài khoản khác / vào ví / đã xác nhận tay" (luồng 1, :150) chỉ có ca khong_phien. Cùng nhánh canXem ở doiSoat.js:438 nên rủi ro thấp.
  Hướng dẫn bước 4 dựa vào nhánh "xác nhận tay → hết đỏ" (doiSoat.js:436 daTay) mà không bài nào của việc này canh.
- backup.js:281-285 ghi `sqlite_sequence` trong giao dịch khôi phục — CHƯA KIỂM trên Turso (đã ghi ở "Gợi ý" của hướng dẫn).
- thu_KHOIPHUC1b.js:183 `bTrong()` tạo B mới mà không đóng máy chủ B cũ (R1c → K1). Rò rỉ trong bài thử, process.exit dọn — không ảnh hưởng kết quả.

ĐÃ SOÁT 8 MỤC (file:dòng):
1. K3 — ĐẠT trừ lỗi 2.
   - Mình tự chạy: gốc 8 · 12 (đỏ R1/R2/R2b/R2c/R6/R6b/R1c/K1/X2a/X2b/X6/S1); HEAD 20 · 0.
   - Ca chặn so HÀNH VI qua route thật: 400 + KHOI_PHUC_SO_LECH + lệch đúng nhóm + máy B vẫn trống + băm không đổi (thu_KHOIPHUC1b.js:192-205).
   - Chỉ có marker (PHEP_THEM khai mà lechToanSo không dùng kết quả) thì không xanh được: R1/R2/R6/K1 đo hành vi; S1 (:306-309) chỉ là phép tĩnh phụ.
   - R1c (:222-237) đủ mọi điều kiện kích hoạt D1 đỏ: ≥ 2 dòng cùng SĐT, ngày 10.12 sau mốc 17.10 (doiSoat.js:59), trừ đúng điều kiện cài đặt. Ca so bằng `xemR1c === 1`.
   - DONVI1a mình chạy trên HEAD: 69 · 0 (G10a ✓, G10 ✓).
2. K4:
   - Một đường khôi phục: backup.js:640 thucHien → :647 kiemSo → khoiPhuc.js:58 lechToanSo (grep `kiemSo|lechToanSo|thucHien(` trong server: không đường khôi phục thứ hai).
   - Danh sách phép thêm chỉ một chỗ: doiSoat.js:494, gọi ở :553 (khôi phục) và :577 (màn).
   - Đỏ ngoài PHEP_THEM chỉ còn KET (:583-588) và SAN (:592-601), đúng Q1 b.
   - Người ghi pos_so_hoa_don: helpers.js:28 (cấp số), orders.js:1256 và kenh/duLieu.js:100 (gắn đơn trong cùng giao dịch). Không đường hợp lệ nào để lại số trống.
   - phepSoTrong (:487-490) tương đương khối SO cũ: cùng điều kiện `order_id IS NULL`, `phien_id IS NULL`.
   - Neo đột biến: 17/17 khớp đúng số lần.
   - Không còn chỗ chưa xử lý.
3. K5 — lỗi 1 (X4). Các luồng còn lại có ca:
   - D1 cũ (K1), CK không phiên / DEN / XNT / DC (K0-K1), D1 nhận nhiều lần (R1c), KET / SAN (K1-K2);
   - khôi phục danh mục không đẩy mã (X5), tệp chưa có khách (X6), token khách mới của B (X4 hiện tại).
4. K1 — lỗi 3.
   - Chú thích code khớp: doiSoat.js:446-447, :477, :492-493, :539-541; backup.js:278-279.
   - Hướng dẫn bước 2 khớp code: tên khoá khachAuth.js:15-16 (KH_JWT_SECRET phải khác JWT_SECRET), auth.js:48.
   - Bước 5: cửa App gọi xoaTaiKhoan (routes/kh/index.js:624).
   - Vòng sửa 2 ghi "## Kiểm có ở 001c29d8": đúng.
5. Đường tiền: không trường tiền nào lấy số client gửi.
   - Việc này chỉ đọc sổ (qua kiemChiDoc, doiSoat.js:545) và đẩy bộ đếm mã khách bằng tham số (backup.js:282-284).
   - Tệp tải lên chỉ chủ quán + PIN dùng được. Server không đổi kể từ ab1259e3.
6. P1: không vi phạm. Commit của việc này (`--first-parent --no-merges --name-only`) không đụng client/. Mọi file nằm trong Phạm vi.
7. Nghiệm thu: bảng dưới.
8. Đơn giản:
   - doiSoat.js:553 — lambda 6 tham số chỉ để truyền ky = null (đã ghi, chấp nhận).
   - Ca X4 nên dùng khách có sẵn trong tệp (lỗi 1) thay vì tạo khách mới.
   - LOAI.phien_app nên lọc theo `cach` (lỗi 2).
   - Không thấy chỗ lan man khác.

NGHIỆM THU:    4/4 mục có bằng chứng (NT4 phần chạy là lời khai) · mục thiếu: không (lỗi 1 là thiếu ca K5, không thiếu mục nghiệm thu)
- NT1 diễn tập: thu_KHOIPHUC1b_dien_tap.js:29-49 (18 loại, A > 0, B = A ở :199-203); :197 mọi trang B = A từng ô; :206-210 Đối soát ngày / tuần / tháng B = A; :187-190 so_sach = màn tháng A.
  Ahamove chèn SQL, ghi rõ ở :119-120 và :243. Bằng chứng: gốc 7 · 1 → HEAD 8 · 0 (bang_chung_do). Mình không chạy bài này (bị dặn).
- NT2 một hàm chung: doiSoat.js:494-505, :553, :577. Ca R1/R2/R2b/R2c/R6/R6b/R9/K1/S1 + G10a — mình chạy, xanh trên HEAD, đỏ trên gốc.
- NT3 khách xoá sau giờ sao lưu: hướng dẫn bước 5 [1b] (trang_thai.md:98-103) + X1a/X1b (thu_KHOIPHUC1b.js:266-273, xanh).
- NT4 không đổi gì khác:
  · diff server chỉ có kiểm sổ (doiSoat.js) + dayMaKhach (Q3 a);
  · thu_KHOIPHUC1.js không có trong diff;
  · server không đổi sau ab1259e3, nên kết quả `--day-du` 249 · 0 sau vòng 1 (trang_thai.md:367-368) còn đúng cho code;
  · kết quả sau vòng 2 (249 · 0 · 2) là lời khai, chưa ghi.

CHƯA SOÁT ĐƯỢC:
- Không chạy thu_KHOIPHUC1.js, hai bài diễn tập, DOISOAT1 / DOISOATNHANH, dot_bien.py, `--day-du`, cổng (bị dặn). Kết quả 17 đột biến và 249 · 0 sau vòng 2 là lời khai.
- Turso: câu ghi sqlite_sequence; thời gian kiểm sổ trong giao dịch.
- Dữ liệu thật: chưa ai đối chiếu xem có dòng SO / CK ĐỎ cũ sẽ chặn mọi lần khôi phục không (đã ghi Phát hiện).

BÀI HỌC:
- KHOÁ (K5): ca của kế hoạch đã duyệt mà bài làm KHÁC (đổi đối tượng — X4 "khách trong tệp" thành "khách mới của B") cũng là thiếu ca. Người soát so ĐỐI TƯỢNG + MONG ĐỢI của từng ca trong bảng kế hoạch với thân ca, không chỉ so tên / mã ca.
- NGUYÊN TẮC (K3): câu đếm "phủ loại X" phải lọc đúng thuộc tính làm nên X (vd `cach = 'tai_khoan'`), nếu không nó đếm cả dữ liệu nền của giả lập.
```

Thư mục nháp mình dùng để chạy gốc: /tmp/claude-0/s/730356768468/scratchpad/goc (server + cong_cu/gia_lap của d8cac8c4, node_modules nối symlink — chỉ đọc). Mình không sửa file nào trong kho, không commit.

### Vòng sửa 4 (máy — LUAT §6.5: hết 3 vòng, lần soát cuối chỉ lỗi NHẸ → làm luôn, không gọi agent soát nữa)
- Lỗi 1 → ca X3 trong `thu_KHOIPHUC1b.js` (530db118): khách K CÓ TRONG TỆP — token App ký trên A TRƯỚC giờ sao lưu (pv = phien_so) → 200 đúng mã trên
  máy B, ví B = ví A lúc sao lưu (60.000đ). Chọn token ký trên A (không ký lại trên B như kế hoạch viết) vì đó là điều Q3 a hứa: khôi phục không đổi mã /
  phiên khách cũ — ký lại trên B thì đột biến đổi phien_so sống. Đột biến VS-DAY-MA-DOI-PV (dayMaKhach tăng phien_so mọi khách) phải bắt X3. Ca K5 nên
  XANH trên gốc (gốc 9 · 12, đúng 12 dòng ✗ của vòng 2); X4 cũ (token khách mới của B) giữ nguyên.
- Lỗi 2 → `LOAI.phien_app` thêm `AND cach = 'tai_khoan'` (530db118).
- Lỗi 3 → số đột biến / đối chứng: dòng "16" là kết quả lượt cũ (giữ làm lịch sử, mỗi lượt có nhãn HEAD); lượt sau vòng sửa 2 đã ghi 17 / 17 ở ba492a6d
  (agent đọc cây lúc dòng đó chưa commit); lượt sau vòng sửa 4 ghi ở `## Kiểm`. `node tu_chay/cong.js chay` chạy ở bước 11.4, ghi dưới.
- NGHI NGỜ (so 20 dòng đầu, nhật ký "cần xem", CK hai cổng / xác nhận tay, rò máy B trong bài): không thuộc "lỗi lần soát nêu" → không sửa ở vòng 4
  (§6.5: chỉ đúng các lỗi lần soát nêu); ghi CHƯA KIỂM ở báo cáo.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
`/soat-bao-mat` (bước 8b, 19.12, HEAD ba492a6d — code = 215f692b): subagent độc lập tìm lỗ hổng → **0 lỗ hổng trước lọc · 0 sau lọc** (bước 2 không tìm
được gì nên không có bước 3 lọc báo nhầm). Báo cáo NGUYÊN VĂN:

# Soát bảo mật KHOIPHUC-1b — Không tìm thấy lỗ hổng

Mình không tìm thấy lỗ hổng nào ở mức Cao hoặc Trung bình có độ tin cậy từ 7/10 trở lên. Mình chỉ đọc code và chạy vài lệnh git / sed / grep để xem. Không sửa file nào, không commit, không đọc .env hay .replit.

## Phạm vi đã soát (`git diff d8cac8c4 HEAD`)
Mã chạy thật có hai file đổi; ngoài ra còn bộ kiểm và các bài thử.

### 1. `server/routes/backup.js:278-285` (hằng `KHOANG_MA_SAU_KHOI_PHUC`, hàm `dayMaKhach`) và lời gọi ở `:646`
- **Câu SQL:** `UPDATE sqlite_sequence … + ?` và `INSERT INTO sqlite_sequence … COALESCE(MAX(id),0) + ?` đều truyền tham số bằng `?`. Giá trị là hằng 1.000.000 viết trong code, tên bảng là chữ cố định `'pos_customers'`. Không có dữ liệu người dùng nào đi vào câu, nên không có SQL injection.
- **Phân quyền:** hàm chỉ chạy trong `POST /restore`. Cửa này đã có sẵn ba lớp khoá, việc này không đụng tới:
  - `authenticate`;
  - chặn ai không phải `owner` ở `:584` (trả 403);
  - ở chế độ sổ tiền thêm `congSoTien` (PIN chủ quán, máy phải trống) ở `:597`.
- Hàm chạy bên trong `sauKhi` của cùng giao dịch khôi phục, trước `kiemSo`. Kiểm sổ ĐỎ thì ném lỗi và cả giao dịch quay lui, kể cả lần đẩy bộ đếm.
- **Tác dụng bảo mật là tích cực:** mã khách mới sau khôi phục không còn trùng mã của khách tạo trên máy cũ sau giờ sao lưu. Nhờ vậy token App còn trên điện thoại khách cũ không trỏ sang một khách mới khác người. Mình không thấy hướng nào lạm dụng được.

### 2. `server/utils/doiSoat.js:446-505, 540-553, 577`
- **`phepSoTrong` (`:487-490`):** câu SQL cố định, không tham số. Kết quả qua `chuoiSoHd` để hiện ở màn Đối soát (giao diện React) và trong lời trả của restore. Không có XSS mới.
- **`PHEP_THEM` / `chayPhepThem` (`:494-505`):** chỉ gom vòng lặp cũ của `chayLuot` vào một chỗ. Màn Đối soát vẫn đọc qua `chiDoc`. Khôi phục đọc qua `q`, mà `q` bọc `kiemChiDoc` trước khi gọi `doc` (`:544`), nên cả 6 phép mới (D1, DEN, CK, XNT, DC, SO) vẫn qua cổng "chỉ đọc".
- **`phepSuaTay` (`:476-483`):** đổi từ chạy song song sang chạy tuần tự, câu SQL giữ nguyên. Không đổi gì về bảo mật.
- **Một điểm đã cân nhắc rồi loại:** mô tả của các phép mới giờ có thể nằm trong lời trả của restore (`so_sach.can_xem`, hoặc lỗi `KHOI_PHUC_SO_LECH` tối đa 20 dòng, `backup.js:658-662, 671-675`). Phép DC có in SĐT khách và người sửa. Nhưng người nhận là chủ quán, đã qua owner + PIN, và chính họ vừa tải lên tệp chứa đúng các dữ liệu đó. Đây không phải lộ dữ liệu cho người khác quyền.

### 3. `kiem_tra_truoc_khi_giao.js:1137, 1181-1182`
Chỉ thêm hai dòng gọi bài thử mới (`thu_KHOIPHUC1b.js`, và `thu_KHOIPHUC1b_dien_tap.js` khi chạy `--day-du`). Không phép kiểm nào bị nới hay bị tắt, nên không vi phạm K8.

### 4. `cong_cu/thu_*.js`, `viec/KHOIPHUC-1b/**`
Chỉ là bài thử và tài liệu, thuộc diện loại trừ, không soát lỗ hổng.

## Đối chiếu với tiền lệ của kho
- **Webhook / cửa nhận từ ngoài:** việc này không thêm cửa nào.
- **Máy chủ tin số tiền máy khách gửi:** không có đường tiền mới.
- **Người này xem / sửa dữ liệu người khác qua SĐT, mã trong tham số:** restore lấy quyền từ `req.user.role` của phiên, không từ tham số.
- **Mã ngắn đoán được:** không có mã ngắn mới. PIN sổ tiền thuộc `congSoTien` có sẵn, việc này không đổi.
- **Lộ khoá / PIN / token trong lời trả, lỗi, nhật ký:** dòng nhật ký `NK_KHOI_PHUC_SO` chỉ ghi tên tệp, ngày đơn cuối và số lệch.

## Chưa kiểm
- Mình không chạy thử, chỉ đọc code.
- Mình không soát lại phần ghép từ main (DONVI-1a: `c86a024a` / `d8cac8c4`), theo đúng lời dặn là phần đó đã soát riêng.
- Mình không soát lại `congSoTien` và `kiemSo` bên trong `server/utils/khoiPhuc.js`, vì việc này không đổi hai hàm đó.

## Trí nhớ
Bộ nhớ của kho không có ghi chú nào liên quan. Không có gì mới cần lưu.

(hết báo cáo)

Sau lần soát này chỉ có vòng sửa 4 (530db118): đổi `cong_cu/thu_KHOIPHUC1b.js`, `cong_cu/thu_KHOIPHUC1b_dien_tap.js` (bài thử — loại trừ 11 của soát
bảo mật) và `viec/KHOIPHUC-1b/dot_bien.py`; `server/` không đổi kể từ ab1259e3 → kết luận giữ nguyên.

SOÁT BẢO MẬT: ĐẠT

## Kiểm
- `npm test -- --day-du` sau vòng sửa 1 (code = ab1259e3; 1f54fb24 chỉ đổi hồ sơ trong `viec/`): **PASS 249 · FAIL 0 · CẢNH BÁO 2** ("✓ Qua hết") — gồm
  `thu_KHOIPHUC1.js` (bài KHOIPHUC-1 cũ, không sửa) và `thu_KHOIPHUC1_dien_tap.js` (sửa theo Q4 a), hai bài mới, DOISOAT1, DOISOATNHANH, DONVI1a.
- `python3 viec/KHOIPHUC-1b/dot_bien.py` (HEAD 1f54fb24): 16 / 16 BẮT (mục Chỗ vá → đột biến).
- `node tu_chay/cong.js tinh . ae7f0580^ HEAD viec/KHOIPHUC-1b` (1f54fb24): A19 / A20 chưa tới lượt (bước 8b, 11.4); 6 dòng `✗ [A6]` cho
  `client/src/utils/api.js` và `viec/DONVI-1/*` — file do commit GHÉP main c86a024a mang vào (đã có ở main d8cac8c4), không phải của việc này; so với
  gốc là main (PR) thì không còn.
- Sau vòng sửa 2 (code = 215f692b; 0be36c02 chỉ hồ sơ): `npm test -- --day-du` **PASS 249 · FAIL 0 · CẢNH BÁO 2** ("✓ Qua hết"); `dot_bien.py`
  17 / 17 BẮT.
- Sau vòng sửa 4 (code = 530db118): `npm test -- --day-du` **PASS 249 · FAIL 0 · CẢNH BÁO 2** ("✓ Qua hết"); `dot_bien.py`: ĐỐI CHỨNG 21 · 0 và 8 · 0; TỔNG 18 đột biến · BẮT 18 · SỐNG 0 · HỎNG 0 · LẠC 0 (VS-DAY-MA-DOI-PV bắt "✗ X3 …").
- Cổng chạy (bước 11.4) — xem `## Cổng` dưới: còn `✗ [A13]` do `--day-du` vượt 900 s của cổng trên máy mây (như DONVI-1), chạy riêng XANH 249 · 0.

## Báo cáo 7 mục
```
VIỆC:        KHOIPHUC-1b — khôi phục sổ tiền: kiểm sổ = mọi phép ĐỎ của màn Đối soát (một hàm chung) + diễn tập dữ liệu mới + khách sau giờ sao lưu
ĐÃ SỬA:      server/utils/doiSoat.js — PHEP_THEM (D1, DEN, CK, XNT, DC, SO) + chayPhepThem: MỘT danh sách cho màn Đối soát (chayLuot) và kiểm sổ
               khôi phục (lechToanSo, toàn sổ, không lọc kỳ); phepSoTrong (SO ở mọi kỳ, bỏ khối SO riêng của kỳ ngày); phepSuaTay tuần tự
               (chạy trong giao dịch khôi phục); chú thích SO / lechToanSo khớp code.
             server/routes/backup.js — dayMaKhach: lượt khôi phục sổ tiền đẩy bộ đếm mã khách lên MAX(id) + 1.000.000 (chủ quán Q3 a), trước kiemSo,
               cùng giao dịch; khôi phục danh mục không đẩy.
             kiem_tra_truoc_khi_giao.js — thêm thu_KHOIPHUC1b.js (luôn) + thu_KHOIPHUC1b_dien_tap.js (--day-du).
             Bài cũ sửa: thu_DOISOATNHANH.js (bước SO — §6.7), thu_DOISOAT1.js (nền số câu 58 + ca H2b), thu_KHOIPHUC1_dien_tap.js (Q4 a: cần xem chỉ
               XNT / DC, ≤ 20 đủ cả, gộp 4 lượt ≥ 1 XNT), thu_DONVI1a.js (G10a: tệp có CK ĐỎ bị chặn; G10 khôi phục tệp đã gỡ báo đó).
BÀI THỬ:     thu_KHOIPHUC1b.js — gốc 9 đạt · 12 hỏng (R1 D1, R2/R2b/R2c CK, R6/R6b SO, R1c D1 cần xem, K1 liệt kê, X2a/X2b/X6 mã khách, S1) → HEAD 21 · 0.
             thu_KHOIPHUC1b_dien_tap.js — gốc 7 · 1 (B kiểm sổ ≠ màn Đối soát) → HEAD 8 · 0 (18 loại dữ liệu B = A, mọi trang, Đối soát ngày/tuần/tháng).
             thu_KHOIPHUC1_dien_tap.js — gốc 25 · 1 → 26 · 0; thu_DOISOATNHANH.js 36 · 3 → 39 · 0; thu_DOISOAT1.js 140 · 1 → 141 · 0;
             thu_DONVI1a.js 67 · 2 → 69 · 0. (bang_chung_do.txt, gốc = server/ trước vá, sau ghép main.)
             Đột biến: 18 (VS-/BV-), mỗi cái một ca phải bắt — kết quả ở ## Kiểm. npm test -- --day-du: PASS 249 · FAIL 0.
ĐÃ RÀ K4:    grep "PHEP_THEM\|chayPhepThem\|phepD1\|phepTienVe\|phepSoTrong" trong server/utils/doiSoat.js → danh sách 1 chỗ (dòng ~494), gọi 2 chỗ
               (lechToanSo, chayLuot); đỏ ngoài danh sách chỉ KET / SAN (đúng Q1 b, không chặn).
             grep "Promise.all" doiSoat.js → 5 chỗ, 1 chỗ nằm trong đường khôi phục (phepSuaTay) đã đổi tuần tự; 4 chỗ còn lại chỉ ở màn / báo cáo.
             grep "kiemSo\|lechToanSo\|thucHien(" server/ → một đường khôi phục.
             Mã cấp lại sau khôi phục: pos_customers đã vá (Q3 a); mã phiên = orderCode payOS (giuCho.js) và số hoá đơn trong ngày (helpers.js) CHƯA vá —
               ngoài phần đã duyệt, đụng tiền → ## Phát hiện + hướng dẫn bước 5.
CHƯA KIỂM:   - Turso: câu ghi bảng hệ thống sqlite_sequence (UPDATE / INSERT) trong giao dịch khôi phục — chỉ thử trên kho file libsql; Turso từ chối thì
               cả lần khôi phục huỷ. Thời gian kiểm sổ (đủ phép) trong giao dịch trên Turso chưa đo.
             - phepSuaTay tuần tự: không bài nào bắt bản song song (libsql cục bộ không lỗi).
             - Diễn tập: chuyến giao Ahamove chèn SQL (không gọi Ahamove); phút 23:59–24:00 và ngày đầu tháng (so màn tháng) chưa thử.
             - Khách xoá tài khoản sau giờ sao lưu: máy không chặn được, chỉ có hướng dẫn; X1b gọi thẳng hàm xoaTaiKhoan, CỬA App (mã xác minh, chặn
               khi còn đơn / tài khoản gia đình) chưa thử trên máy mới.
             - Dữ liệu thật: chưa ai đối chiếu xem production có dòng SO / CK ĐỎ cũ (sẽ chặn mọi lần khôi phục từ tệp đêm) không.
             - Mã phiên payOS / số hoá đơn cấp lại sau khôi phục: chưa vá, chưa có bài thử (Phát hiện).
             - Nghi ngờ soát vòng 3 không sửa ở vòng 4: diễn tập so 20 dòng cần xem đầu (lệch khi > 20); nhật ký "cần xem n" không có ca; CK cần xem
               "hai cổng / tài khoản khác / vào ví / đã xác nhận tay" chỉ có ca khong_phien.
GIT:         git log --oneline -2 (lúc chạy cổng, HEAD ĐÃ KIỂM):
               25434ffd KHOIPHUC-1b: soát vòng 3 nguyên văn, vòng sửa 4, soát bảo mật ĐẠT, kiểm 249/0 + đột biến 18/18, báo cáo 7 mục, bài học
               530db118 KHOIPHUC-1b: vòng sửa 4 (chat soát thay) — ca X3 khách trong tệp dùng App + ví, đếm phiên App lọc cach, đột biến VS-DAY-MA-DOI-PV
             (commit sau đó chỉ ghi trang_thai.md — mục Cổng + dòng HEAD ĐÃ KIỂM)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 5 · BỎ 4 — chi tiết ở ## Bài học
```
Nghiệm thu — đếm từng mục:
1. Diễn tập A → B trống, so mọi bảng + Đối soát hai máy BẰNG nhau, đủ dữ liệu mới (sàn, hoàn TM/CK + ảnh, mã bill App, đơn App, giao, quán tặng, hệ
   số, Giờ vàng, hộ kinh doanh): `thu_KHOIPHUC1b_dien_tap.js` — 18 loại A > 0 và B = A, mọi trang B = A từng ô, Đối soát ngày / tuần / tháng B = A;
   gốc 7 · 1 → 8 · 0. Ahamove chèn SQL (ghi rõ); ảnh biên lai không có trong tệp (cột `anh` bị bỏ khi xuất — Phát hiện).
2. Kiểm sổ chạy MỌI phép ĐỎ của màn Đối soát qua MỘT hàm chung: `chayPhepThem` / `PHEP_THEM` (doiSoat.js) — ca R1, R2, R2b, R2c, R6, R6b, R9, K1,
   S1, G10a; đột biến VS-PHEP-THEM-BO-D1/CK/SO, VS-CHEP-DANH-SACH, BV-PHEP-THEM-KHOI-PHUC.
3. Khách xoá tài khoản sau giờ sao lưu: hướng dẫn 5 bước bản 1b (bước 5) + ca X1a / X1b; máy không chặn được (lần xoá chỉ ở kho cũ) — ghi rõ.
4. Không đổi đường khôi phục ngoài kiểm sổ + mục 3 (+ dayMaKhach đã duyệt Q3 a); bài KHOIPHUC-1 cũ `thu_KHOIPHUC1.js` không sửa, xanh trong
   `npm test -- --day-du` 249 · 0; bài diễn tập cũ sửa theo Q4 a (gốc 25 · 1 → 26 · 0).

## Bài học
Sự cố của việc này (đếm từ `.tu_chay_nhat_ky.jsonl` ngày 19.12 + hồ sơ): người gác chặn 22 lần — B-BIMAT-CHU 6 (grep / heredoc có chữ SECRET trên
file bài thử và trang_thai), B-PHANTICH 5 (ghi file bằng redirect, lệnh chạy script ghép), CC-LA 2 (công cụ trí nhớ), B-DICHCHU 2 (đích `cp` là biến),
B-CD-VITRI 2, GIT-KEO 1 (`git fetch origin main`), GIT-LENH 1 (`git rev-list`), khác 3; kho nông làm 3 bài đọc lịch sử git đỏ; bài diễn tập cũ đỏ →
phải hỏi (Q4); bài DONVI-1a (ghép từ main) đỏ sau ghép; soát độc lập 3 vòng KHÔNG ĐẠT nhẹ (thiếu ca kế hoạch R1c, X4; đường song song mã phiên);
vượt ngân sách ~9 % (bài thử); `npm test` chạy trước 590 s bị cắt.
- **KHOÁ 1 (ngoài Phạm vi — đề xuất `tu_chay/`, cổng tĩnh):** mỗi mã ca trong bảng ca của `ke_hoach.md` (vd `R1c`, `X4`) phải xuất hiện trong một bài
  thử của việc, hoặc có dòng "bỏ ca <mã>: <lý do>" trong `trang_thai.md`. Ca đỏ: kế hoạch KHOIPHUC-1b có R1c mà bài không có (soát vòng 2 bắt).
  Không bắt được việc "ca đổi đối tượng" (X4) — phần đó để NGUYÊN TẮC 1.
- **KHOÁ 2 (ngoài Phạm vi — đề xuất bộ kiểm):** bài đọc lịch sử git (BH2, SAOLUUDEM1, NDAPI1) trên kho nông in "kho nông — chạy git fetch --unshallow"
  thay vì đỏ khó hiểu. Ca đỏ: `git rev-parse --is-shallow-repository` = true → bài phải báo đúng câu đó.
- **NGUYÊN TẮC 1 (K5 — KHUON_LOI.md, đề xuất):** soát / tự rà so ĐỐI TƯỢNG + MONG ĐỢI của từng ca kế hoạch với THÂN ca, không chỉ tên ca (X4 "khách
  trong tệp" thành "khách mới của B" lọt 2 vòng soát).
- **NGUYÊN TẮC 2 (K4, đề xuất):** vá "mã bị cấp lại sau khôi phục / thay kho" cho một bảng → grep mọi mã AUTOINCREMENT / dãy số đi ra ngoài máy (token,
  orderCode payOS = mã phiên, nội dung CK theo số hoá đơn, mã gửi) — vòng 1 bắt mã phiên / số hoá đơn.
- **NGUYÊN TẮC 3 (K1, đề xuất):** câu ghi bảng hệ thống SQLite (`sqlite_*`) trong đường cứu hộ → CHƯA KIỂM trên Turso cho tới khi diễn tập Turso thật.
- **NGUYÊN TẮC 4 (K3, đề xuất):** câu đếm "phủ loại X" lọc đúng thuộc tính làm nên X (`cach = 'tai_khoan'`, `nhap_phone`, `type = 'tien_thua'`) — diễn tập
  từng đếm sai cột và đếm cả dữ liệu nền; ca đọc danh sách đã bị cắt (20 dòng) không được hứa "mọi dòng".
- **NGUYÊN TẮC 5 (K5, đề xuất):** sau khi chat ghép main vào nhánh, chạy lại `npm test -- --day-du` TRƯỚC khi viết tiếp — bài của việc vừa ghép (DONVI-1a
  G10) có thể đỏ vì hành vi đã duyệt của việc mình (CK ĐỎ chặn khôi phục).
- **BỎ 1:** lệnh bị người gác chặn — mỗi lần làm đúng hướng dẫn trong lời chặn (Edit thay heredoc, đường dẫn viết thẳng, lệnh tách riêng); đã có luật.
- **BỎ 2:** bài diễn tập cũ đỏ phải hỏi (Q4) — LUAT §6.8/§6.9 đã có cách; kế hoạch chọn "dừng hỏi" là đúng lúc đó.
- **BỎ 3:** `npm test` > 590 s bị cắt — chạy nền; một lần.
- **BỎ 4:** vượt ngân sách ~9 % — toàn bài thử (diễn tập 18 loại + ca soát), mã thật +40 / −21.
Dọn: không đề xuất xoá lời dặn nào (chưa có phép kiểm làm thay các nguyên tắc trên). KHUON_LOI.md / tu_chay/ ngoài Phạm vi → máy không sửa.

## Cổng (bước 11.4 — đứng ở HEAD 25434ffd, cây sạch)
Lần 1 — `node tu_chay/cong.js chay . ae7f0580^ HEAD viec/KHOIPHUC-1b` (mốc theo skill) — chép nguyên các dòng ✗:
```
· CẢNH BÁO A16: `cong_cu/thu_KHOIPHUC1b_dien_tap.js` chạy trên gốc in 4 ca ≠ 8 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ [A16] viec/KHOIPHUC-1b/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_NDAPI1.js: <N>"
✗ [A16] viec/KHOIPHUC-1b/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_NHATKYCAIDAT1.js: <N>"
✗ CỔNG ĐỎ (CHẠY) — 3 lý do
```
Hai dòng A16: `thu_NDAPI1.js`, `thu_NHATKYCAIDAT1.js` là bài của DONVI-1a — nằm trong khoảng `ae7f0580^..HEAD` chỉ vì commit GHÉP main c86a024a
(`git log` hai file: 63b06279 / 3bdfbea7 / 02c970c4 — đều của DONVI-1); việc này không đổi hai bài đó. Mốc đúng của phần việc này sau khi ghép là
main d8cac8c4 (gốc của PR). Cảnh báo A16 diễn tập: trên gốc bài dừng ở phép kiểm sổ (7 · 1 theo bằng chứng) — đúng dạng "bài dừng sớm trên gốc".

Lần 2 — `node tu_chay/cong.js chay . d8cac8c4 HEAD viec/KHOIPHUC-1b` (mốc = main đã ghép) — chép nguyên:
```
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
A13 — truy nguyên (K2 / K8, không nói bộ kiểm bắt oan khi chưa đo): cổng chạy lệnh với giới hạn 900 s (`tu_chay/cong.js:322`), quá giờ thì giết tiến
trình, đuôi đầu ra RỖNG — đúng như hai lần trên (A13 `npm test` cùng cổng thì XANH). Chạy riêng `node kiem_tra_truoc_khi_giao.js --day-du` ở HEAD
25434ffd (06:19 → xong trước 06:40, ~20 phút > 900 s): **PASS 249 · FAIL 0 · CẢNH BÁO 2**. Cùng hiện tượng và cùng kết luận với DONVI-1
(`viec/DONVI-1/trang_thai.md` mục Cổng: ~26 phút, đã ghi Phát hiện khung). Không sửa `cong.js` (ngoài Phạm vi, khung đóng băng — LUAT §7). A11, A12,
A16 (mốc main), A17–A20: không báo đỏ. A13 `--day-du` trong cổng = CHƯA KIỂM ở máy mây; cổng PR trên GitHub là lần kiểm A13 thật.

HEAD ĐÃ KIỂM: 25434ffd

## Chat gộp — ghép main 3b34c168 (19.12)
Chat POS ghép main (MANKHACH-2c) vào nhánh, không xung đột mã; dựng lại dist. Chạy lại sau ghép: thu_NHATKYCAIDAT1 83·0, thu_KHOIPHUC1b 21·0, thu_KHOIPHUC1b_dien_tap 8·0, thu_KHOIPHUC1_dien_tap 26·0, DOISOAT1 141·0, DOISOATNHANH 39·0, DONVI1a 69·0. SỐ CA khớp (so_ca.py).

HEAD ĐÃ KIỂM: 94fc2d51
