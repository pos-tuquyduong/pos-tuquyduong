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
  trên gốc SAU GHÉP (ce4b5a70). Ngân sách: mã thật +36 / −18 (doiSoat.js 27/18, backup.js 9); bài thử 552 dòng mới + 26 dòng sửa ở 3 bài cũ + 5 dòng bộ
  kiểm ≈ 620 dòng thêm — nhỉnh hơn ~600 của phiếu, phần vượt là bài thử (diễn tập đủ 18 loại dữ liệu).

## Đang ở
Phiên `tiep` lần 2: Q4 (a) + hộ kinh doanh xong, bằng chứng đỏ sau ghép đã ghi. Đang bước 6 (`npm test -- --day-du`), rồi `/ra-soat`, `/soat-bao-mat`, báo cáo.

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
| `backup.js` `dayMaKhach` trong lượt sổ tiền (Q3 a) | BV-DAY-MA · VS-DAY-MA-NHO · VS-DAY-MA-DANH-MUC · VS-DAY-MA-BO-INSERT · VS-DAY-MA-BO-MAX | X2a/X2b · X2a · X5 · X6 · X2a/X2b |

Kết quả `python3 viec/KHOIPHUC-1b/dot_bien.py` (19.12): đối chứng XANH cả hai bài (18 · 0 và 8 · 0); 15 đột biến · BẮT 14 · LẠC 1 (VS-CAN-XEM-THANH-DO: bài
sập ở X1b khi K1 bị chặn) → sửa bài (10b97f4d), chạy lại riêng: BẮT (✗ K1). Tổng: 15/15 BẮT.

Tên đột biến: BV-PHEP-THEM-KHOI-PHUC, VS-PHEP-THEM-BO-D1, VS-PHEP-THEM-BO-CK, VS-PHEP-THEM-BO-SO, VS-CAN-XEM-THANH-DO, VS-KHOI-PHUC-LOC-KY,
VS-CHEP-DANH-SACH, VS-SO-CAN-XEM, VS-SO-CO-DON, BV-PHEP-THEM-DIEN-TAP, BV-DAY-MA, VS-DAY-MA-NHO, VS-DAY-MA-DANH-MUC, VS-DAY-MA-BO-INSERT, VS-DAY-MA-BO-MAX.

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
5. **Sau khi xong (trước khi mở bán):** (a) mở **Cần duyệt** xem lại việc đang chờ trong tệp (yêu cầu hoàn, làm lại chờ duyệt…) — đó là việc của hôm qua,
   xem kỹ trước khi duyệt; (b) mở **Đối soát** nếu có lệch cũ / cần xem; **[1b] mở thêm Đối soát NGÀY của hôm sao lưu (két) và TUẦN (tiền sàn) — lệch
   ở đó không chặn khôi phục nhưng vẫn hiện như máy cũ**; (c) tạo lại tài khoản nhân viên (tệp không mang mật khẩu), ghép lại màn khách, trạm in, máy
   nhận thông báo; App KH tự đăng ký nhận thông báo lại; khách App đăng nhập bằng mật khẩu phải đặt lại mật khẩu bằng mã — báo trước cho khách quen;
   (d) sổ là sổ LÚC SAO LƯU: việc xảy ra sau giờ sao lưu (đơn bán, nạp ví, khách mới đăng ký…) không có trong tệp — ghi tay rồi làm lại.
   **[1b] Mã khách mới trên máy mới bắt đầu từ khoảng 1.000.000 trở lên** (máy tự đẩy, cố ý — để không trùng mã khách tạo trên máy cũ sau giờ sao lưu).
   **[1b] Khách đã TỰ XOÁ tài khoản sau giờ sao lưu:** máy không thể biết (lần xoá chỉ ghi ở kho cũ đã hỏng) → tài khoản cũ quay lại với ví / điểm cũ.
   Cách xử lý an toàn: khách nào báo "tôi đã xoá rồi" → nhờ khách xoá lại bằng chức năng xoá tài khoản của App (cùng hàm xoá
   `xoaTaiKhoan` — bài thử X1b: chạy bình thường trên máy mới); không tự dùng ví / điểm của tài khoản đó thay khách; ghi tay danh sách khách báo đã xoá.
Gợi ý: diễn tập một lần trên Replit (kho thử) với tệp đêm thật trước khi cần đến.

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
