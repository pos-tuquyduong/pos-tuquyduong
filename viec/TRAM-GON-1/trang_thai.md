# TRAM-GON-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- nhánh: viec/TRAM-GON-1 · cây sạch · fetch origin viec/TRAM-GON-1 xong
- HEAD 54fc385 · FETCH_HEAD 54fc385 (bằng nhau — không kéo)
```
54fc385 PHIEU: TRAM-GON-1 — Trạm in: Đã xong gần đây gọn theo đơn + nút Học lại khổ tem
f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
```

## Tiến độ
- bước 2 đọc · bước 3 kế hoạch (ke_hoach.md) + agent phụ soát kế hoạch (4 câu) — nhận: KHÔNG thêm `hoc_kho` vào `LOAI` (themDonApp sẽ tạo lệnh
  học khổ cho mọi đơn App, quayGuiIn nhận qua POST /lenh); lời "đang chờ học khổ" cả ở In lại; thêm ca A4 khối "Đơn đang chờ in"; ô bấm 44 px; ghi bài
  vào kiem_tra_truoc_khi_giao.js. Không nhận: bỏ bước 075 (giữ khả năng trạm trong biến bộ nhớ) — Render ngủ / thức là mất, nút mờ oan sau mỗi lần
  máy chủ dậy; cột 075 là một dòng `themCot`, cùng khuôn 072.
- bước 4 bài thử đỏ trên gốc (bang_chung_do.txt) · bước 5 sửa · bước 6 kiểm
- bước 6: `npm test` lần 1 đỏ 4 mục — 3 bài (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1) đọc lịch sử git mà kho NÔNG (`fatal: bad revision 'cbbb809..HEAD'`)
  → `git fetch -q --unshallow origin viec/TRAM-GON-1` (chỉ tải lịch sử, không đổi file). Mục thứ 4 là thật: thu_TRAMMAC1 C4 khoá màn Trạm in 11 `<button`,
  nút "Học lại khổ tem" (phiếu B1) làm thành 12 → sửa C4 thành 12 (bài sửa thường, LUAT §6.8/6.9: bản gốc bài chạy trên code mới ĐỎ; bản mới ĐỎ trên cây
  gốc, `SỐ CA` trong bang_chung_do.txt). Hai nút gom của DaXong nằm file riêng nên không vào số đếm này.
- Stop hook môi trường đòi commit + push lúc đang chờ `npm test` — không làm gì khác ngoài quy trình (commit từng file ở bước 7).

## Số đã chốt
- `SO_DON_XONG = 30` (server/utils/hangDoiIn.js) — máy chủ trả MỌI lệnh đã xong của 30 đơn gần nhất (mỗi lệnh thử / học khổ tính một "đơn").
  `CUA_SO_XONG = 200` — chọn 30 đơn trong 200 lệnh đã xong mới nhất (giới hạn số dòng Turso đọc mỗi nhịp 5 s; đơn đã chọn lấy đủ lệnh qua chỉ mục
  order_id). Kế hoạch truy vấn đã đo (EXPLAIN QUERY PLAN): vế chọn quét ngược theo id rồi dừng ở 200; vế lấy lệnh `SEARCH … idx_lenh_in_don` +
  `INTEGER PRIMARY KEY` — không quét cả bảng.
- `SO_DON_HIEN = 5` (client/src/utils/tramIn.js) — số đơn hiện mặc định.

## Lệnh TSPL học khổ — nguồn
- Chuỗi gửi máy tem: `SIZE <rộng> mm,<cao> mm` · `GAP <khe> mm,0 mm` · `GAPDETECT` (khổ lấy từ Cài đặt hoá đơn qua `docBoIn` của quầy).
- Nguồn: TSC "TSPL/TSPL2 Programming Manual" (fs.tscprinters.com, mục GAPDETECT): `GAPDETECT [x, y]` — x = chiều dài giấy (chấm), y = chiều dài khe
  (chấm); BỎ x, y thì máy tự đo chiều dài tem và khe. Tài liệu FBPL của Brother (bản sao bộ lệnh TSPL) ghi cùng cú pháp và cảnh báo: số x, y lệch khổ
  thật thì GAPDETECT chạy sai → chọn dạng KHÔNG tham số (máy tự đo, đúng cả khi khổ cài sai). Xprinter Q361U nói bộ lệnh TSPL (tram_in/may_in.js
  đã in tem bằng SIZE / GAP / BITMAP / PRINT). Không tìm được tài liệu lập trình riêng của Xprinter — CHƯA thử trên máy thật.

## Chỗ vá → đột biến (viec/TRAM-GON-1/dot_bien.py)
| Chỗ vá | Đột biến |
|---|---|
| tramIn.js gomDonXong — khoá đơn order_id | VS-1-gom-theo-ma-don |
| tramIn.js — lệnh thử gom theo lượt | VS-2-thu-khong-gom-theo-luot |
| tramIn.js SO_DON_HIEN | BV-3-bo-gioi-han-5 |
| tramIn.js DA_IN (in_tay là đã in) | VS-4-in-tay-thanh-vang |
| tramIn.js giờ / người lệnh mới nhất | VS-5-gio-cua-lenh-cu-nhat |
| tramIn.js tóm tắt "in lại" | BV-6-tom-tat-bo-in-lai |
| tramIn.js tóm tắt đếm LỆNH (một đơn vị — vòng sửa 1) | VS-30-dem-bill-theo-lien |
| tramIn.js khoá lượt thử theo lệnh cũ nhất (vòng sửa 1) | VS-31-khoa-thu-theo-lenh-moi |
| DaXong.jsx nhãn "In thử" / "· App" (vòng sửa 2) | VS-35-thu-hien-ma-don, BV-36-bo-nhan-app |
| DaXong.jsx mặc định thu | BV-7-dong-gop-luon-mo |
| DaXong.jsx nút Xem tất cả chỉ khi > 5 | VS-8-nut-xem-tat-ca-luon-hien |
| hangDoiIn.js danhSach theo đơn | BV-9-danh-sach-theo-lenh, VS-10-lenh-thu-chung-mot-khoa, VS-11-cua-so-qua-hep, VS-28-cua-so-qua-rong, VS-34-cua-so-199 |
| hangDoiIn.js tramNhan lọc theo ho_tro của lượt hỏi | VS-12-giao-cho-tram-khong-ho-tro |
| hangDoiIn.js tramNhan lưu ho_tro đã lọc | VS-13-luu-ho-tro-khong-loc, VS-33-ho-tro-khong-kiem-mang |
| hangDoiIn.js tramNhan ghi ho_tro câu riêng, lỗi chỉ log (vòng sửa 2) | BV-32-ho-tro-ghi-chung-cau-chinh |
| hangDoiIn.js tramNhan ghi ho_tro CHỈ khi đổi (vòng sửa 4) | BV-37-ho-tro-ghi-moi-nhip |
| hangDoiIn.js quayGuiThu kiểm hỗ trợ | BV-14-nut-khong-kiem-ho-tro |
| hangDoiIn.js inLaiLenh kiểm hỗ trợ (đường song song) | BV-15-in-lai-khong-kiem-ho-tro |
| hangDoiIn.js themThu giới hạn một lệnh chờ (dùng lại) | BV-16-bo-gioi-han-cho |
| hangDoiIn.js mayCuaTo học khổ → tem | VS-17-hoc-kho-ra-may-bill |
| hangDoiIn.js lời "đang chờ học khổ" | VS-18-loi-dang-cho-cua-in-thu |
| hangDoiIn.js duLieuHocKho khổ theo Cài đặt | VS-19-kho-khong-theo-cai-dat |
| hangDoiIn.js tomTat hoc_kho | BV-20-tom-tat-khong-bao-hoc-kho |
| routes/in.js chuyển ho_tro | BV-21-route-khong-chuyen-ho-tro |
| may_in.js tsplHocKho | VS-22-tspl-thieu-gapdetect, VS-23-tspl-them-print |
| tram_in.js báo ho_tro | BV-24-tram-khong-bao-ho-tro |
| tram_in.js nhánh học khổ không vẽ | BV-25-tram-ve-lenh-hoc-kho |
| tram_in.js học khổ không IP máy tem → lỗi (vòng sửa 1) | BV-29-hoc-kho-khong-chan-ip |
| index.jsx dùng DaXong | BV-26-man-van-mot-lenh-mot-hang |
| index.jsx nút mờ khi trạm cũ | VS-27-nut-hoc-kho-luon-sang |

Kết quả `python3 viec/TRAM-GON-1/dot_bien.py`:
- lần 1 (trước soát): ĐỐI CHỨNG xanh 33 · BẮT 26 · SỐNG 1 (VS-11 — cửa sổ 30 vẫn xanh: S1 không có đơn nhiều lệnh) · HỎNG 0 · LẠC 0.
- lần 2 (vòng sửa 1, thêm S4 / S5 / G7 / M4): ĐỐI CHỨNG XANH · 37 đạt · 0 hỏng · TỔNG 31 đột biến · BẮT 31 · SỐNG 0 · HỎNG 0 · LẠC 0.
- lần 3 (vòng sửa 2, thêm V6 / H9 / H10 / S6): ĐỐI CHỨNG XANH · 41 đạt · 0 hỏng · TỔNG 36 đột biến · BẮT 36 · SỐNG 0 · HỎNG 0 · LẠC 0.

## Phát hiện
- Khổ tem cài khe 0 mm (giấy liền, Cài đặt cho phép 0–10): bấm "Học lại khổ tem" vẫn gửi GAPDETECT — với giấy liền máy có thể kéo một đoạn giấy dài
  rồi báo lỗi. Không chặn (phiếu không nói; quán đang dùng cuộn decal khe 2 mm) — chủ quán quyết nếu cần.
- Tóm tắt dòng gộp đếm số LỆNH mỗi loại (vòng sửa 1, người soát chỉ ra bill đếm liên còn tem đếm lệnh — hai đơn vị). Ví dụ phiếu "Tem 2" đọc được hai
  nghĩa (2 tem / tem ly 2); số tem của lệnh tem CẢ ĐƠN không có trong dữ liệu danh sách (cần đọc thêm món) → chọn một đơn vị là lần in; số liên / ly
  xem ở hàng chi tiết. Chủ quán muốn đếm theo tờ giấy thì nói — đổi ở `gomDonXong`.
- "✓ Đã in" của dòng gộp xét các lệnh trong khối "Đã xong gần đây"; lệnh LỖI của cùng đơn nằm ở khối "Lệnh in lỗi" ngay trên (soát lần 2). Chủ quán muốn
  dòng gộp vàng khi đơn còn tờ lỗi thì nói.
- Bộ kiểm có sẵn một cảnh báo không thuộc việc này: `route GET có lệnh ghi (1) — packages.js:196`.
- Lệnh in lỗi đã In lại thành công: lệnh lỗi cũ thành "bỏ" (donHang) → dòng gộp vàng "có tờ bị bỏ" dù giấy đã ra đủ. Đúng chữ phiếu A1 ("Đã in lại / bỏ"
  → vàng); chủ quán thấy dễ hiểu nhầm thì đổi lời.
- Lệnh học khổ đi vòng hàng đợi "thử" nên dòng gộp ghi "In thử", tóm tắt ghi "Học khổ tem"; hàng chi tiết cột 1 cũng "In thử" (thu_INTHU1 C3 khoá chữ này).

## Hướng dẫn chủ quán — cài lại trạm in (để dùng nút "Học lại khổ tem")
Việc này là gì: chương trình trạm in trên máy tính Windows ở quầy được tải về MỘT lần lúc cài. Nút mới cần bản trạm mới, nên phải cài lại một lần.
Khoá trạm đã lưu trên máy đó vẫn dùng tiếp — không phải dán lại khoá.
1. Đợi quầy vắng (không có đơn đang in). Trên máy tính ở quầy, nhìn góc phải dưới màn hình (cạnh đồng hồ) thấy biểu tượng trạm in.
2. Bấm chuột PHẢI vào biểu tượng đó → chọn "Tat tram in". (Bước này quan trọng: không tắt thì sau khi cài sẽ có hai trạm cùng chạy.)
3. Trên máy đó, mở POS bằng tài khoản chủ quán → vào màn Trạm in → kéo xuống khung "Cài đặt trạm in (chủ quán)" → bấm "Tải bộ cài trạm in (Windows)".
4. Mở thư mục Tải về (Downloads), bấm đúp tệp `cai_tram_in.cmd`. Cửa sổ đen hiện "Dang cai tram in…", chờ tới dòng "Xong." (khoảng 1 phút) rồi đóng.
5. Biểu tượng trạm in hiện lại ở góc phải dưới, màu xanh.
6. Quay lại màn Trạm in (bấm tải lại trang). Trong khung "In thử", nút "Học lại khổ tem" không còn mờ, dòng chữ vàng "Cần cài lại trạm in…" biến mất
   (chậm nhất khoảng 15 giây sau khi trạm chạy).
7. Thử: lắp cuộn tem → bấm "Học lại khổ tem" → máy tem chạy ra vài tem trắng (xé bỏ) → bấm "In thử tem" → ra đúng 1 tem, chữ không sát mép.
Nếu bước 4 báo "CAI KHONG THANH CONG": chụp màn hình gửi lại cho chat.

## Soát độc lập — lần 1 (/ra-soat, HEAD 191f19b9)
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. client/src/utils/tramIn.js:107 (dem trong gomDonXong) — tóm tắt đếm KHÔNG cùng đơn vị: bill tính theo LIÊN, tem tính theo số LỆNH; lệnh tem
   cả đơn (to_so = 0) in N tem nhưng chỉ ghi "Tem"; in lại 1 ly → "Tem ×2" dù giấy là N+1. Phiếu A1 ví dụ "Tem 2". G1 khoá đúng hành vi lệch này. — K4 + K1
2. viec/TRAM-GON-1/ke_hoach.md — bảng ca ↔ nghiệm thu lệch: B3 ghi "H7 (409 khi trạm chưa báo)" (thật là H0; H7 là hai người bấm); A5 "≥ 40 px"
   (D6 kiểm 44); A3 xếp V4 (V4 là A1); "SO_DON_HIEN = 5 (DaXong)" (thật ở tramIn.js:83); tên đột biến cuối file không khớp dot_bien.py
   ("BV-dong-gop-co-in-lai" không tồn tại). — K1, K4 hồ sơ
3. tram_in/tram_in.js:120 — nhánh học khổ gọi thẳng M.noi(ip, …) không có chặn `if (!ip)` như M.gui (may_in.js:101); ip trống →
   net.createConnection({host: undefined}) nối localhost:9100. Xác suất rất thấp. — K4
4. thu_TRAMMAC1.js:675 — tên ca "C4 không thêm nút mới" mà khoá 12 nút. — K3 nhẹ
NGHI NGỜ: khoá dòng gộp In thử `thu-${id mới nhất}` đổi khi lượt có lệnh thử mới → dòng đang mở tự thu; "⚠ có tờ bị bỏ" khi lệnh lỗi đã in lại thành
  công (đúng chữ phiếu A1, có thể gây hiểu nhầm — hỏi chủ quán); danhSach đọc ~200 dòng / nhịp 5 s (trước ~30), kế hoạch truy vấn đã đo lại khớp;
  tramNhan chưa có ca ho_tro không phải mảng / chữ lạ.
NGHIỆM THU: 9/11 · thiếu: C1 (chưa ghi kết quả đột biến, cong.js chay, npm test / --day-du), C2 (thiếu thao tác thử tay cho khối "Đã xong gần đây")
CHƯA SOÁT ĐƯỢC: GAPDETECT trên Xprinter Q361U thật; số bước 075 trùng nhánh khác; bộ đột biến (không chạy lại); cài lại trạm trên Windows thật.
BÀI HỌC: KHOÁ — cổng soi tên đột biến nhắc trong ke_hoach.md phải có trong dot_bien.py; KHOÁ — mọi đường gửi byte ra máy in qua hàm có chặn `!ip`.
  NGUYÊN TẮC — tóm tắt nhiều loại phải cùng một đơn vị, ghi rõ; NGUYÊN TẮC — bảng ca ↔ nghiệm thu sửa lại sau khi đổi ca / ngưỡng.
```
(Rút gọn dòng, giữ nguyên nội dung; bản đầy đủ có phần K-mục: K3 đỏ trên gốc 4·29, K4 các đường song song đã rà đủ trừ lỗi 3, K5 không chặn oan, không
trường tiền, P1 dist build sau src.)

### Vòng sửa 1
- Lỗi 1 → `gomDonXong` đếm số LỆNH mọi loại (một đơn vị); G1 đổi kỳ vọng "Bill ×2 · Tem · Pha chế · in lại"; ghi Phát hiện về nghĩa "Tem 2". Đột biến VS-30.
- Lỗi 2 → ke_hoach.md sửa bảng ca ↔ nghiệm thu đúng ca thật; danh sách đột biến chỉ về trang_thai.md (một nguồn).
- Lỗi 3 → tram_in.js: `!ip ||` trước M.noi, so `=== null` như M.gui; ca M4 (cấu hình cùng lượt không có IP tem → lỗi mat_ket_noi, máy không nhận byte);
  đột biến BV-29 (gỡ chặn → máy giả nhận byte qua localhost → BẮT).
- Lỗi 4 → đổi tên C4 "TRAM-MAC-1 không thêm nút; màn có đúng 12 <button …".
- Nghi ngờ khoá lượt thử → khoá theo lệnh CŨ nhất của lượt; ca G7, đột biến VS-31. "có tờ bị bỏ" → Phát hiện. Cửa sổ 200 → thêm S4 / S5 (đột biến
  VS-11 SỐNG ở lần 1 nay BẮT; thêm VS-28 nới cửa sổ).
- Gọn: tên "Học khổ tem" một chỗ (`TEN_NGAN` xuất từ tramIn.js, index.jsx dùng lại).
- C2 thao tác thử tay: ở mục "Thử tay" dưới đây.

## Thử tay (C2) — chủ quán làm trên điện thoại
1. Mở POS › Trạm in, kéo tới "Đã xong gần đây": mỗi đơn một dòng (▸ mã đơn · tóm tắt · giờ · ✓ Đã in). Bấm một dòng → mở ra các tờ, mỗi tờ có nút
   "In lại"; bấm lại → thu vào. Có hơn 5 đơn thì cuối khối có nút "Xem tất cả (n đơn)".
2. Sau khi cài lại trạm (mục "Hướng dẫn chủ quán" ở trên): khung "In thử" có nút "Học lại khổ tem" sáng; bấm → máy tem chạy vài tem trắng; bấm "In thử tem" → 1 tem
   đúng chỗ.

## Soát độc lập — lần 2 (/ra-soat, HEAD 27947915)
```
KHÔNG ĐẠT (chỉ lỗi NHẸ)
Đối chiếu lần 1: lỗi 1, 3, 4 và nghi ngờ khoá lượt thử ĐÃ SỬA; lỗi 2 sửa chưa đủ (lỗi 1 dưới).
LỖI TÌM ĐƯỢC:
1. viec/TRAM-GON-1/ke_hoach.md:28 — còn câu "số tờ n = tổng (bill: so_lien, khác: 1)" — cách đếm cũ vòng sửa 1 đã bỏ. — K4 hồ sơ + K1 — NHẸ
2. server/utils/hangDoiIn.js:281 — câu UPDATE chính của tramNhan ghi thêm cột ho_tro (bước 075): bước 060–075 hỏng → mọi /may/nhan 500, trạm ngừng
   in. TRAM-MAC-1 đã cách ly cột 072 (hocDiaChi try/catch). Cách gọn: tách câu ghi ho_tro, try/catch chỉ log. — K4 — NHẸ
3. cong_cu/thu_TRAMGON1.js S4/S5 — CUA_SO_XONG = 200 chỉ khoá phía trên; 193–199 vẫn xanh. Thiếu ca lệnh thứ 200 là lệnh duy nhất của đơn. — K3 — NHẸ
4. server/utils/hangDoiIn.js:280 — ho_tro không phải mảng / chữ lạ chưa có ca; đột biến bỏ Array.isArray ('xhoc_kho'.includes → true) sống. — K3 — NHẸ
NGHI NGỜ: "✓ Đã in" chỉ xét lệnh trong khối Đã xong (đơn có tem LỖI ở khối trên vẫn xanh) — chủ quán chốt cách hiểu; đếm LỆNH làm mất "Bill ×2" ví dụ
  phiếu (đã ghi Phát hiện); nhãn "In thử" / "· App" của DaXong chưa có ca vẽ; hàng chi tiết lệnh học khổ còn nút In lại khi trạm cũ (máy chủ chặn 409
  — L2); khoá lượt thử đổi khi lệnh cũ nhất rơi khỏi danh sách (hiếm).
NGHIỆM THU: 11/11 · thiếu: không
CHƯA SOÁT ĐƯỢC: GAPDETECT trên Xprinter thật (kể cả trạng thái 1,5 s sau lệnh); bộ đột biến không chạy lại (chỉ đếm neo: 32 neo khớp 1 lần);
  cài lại trạm trên Windows; ca [D] trên cổng GitHub; truy vấn trên Turso thật.
BÀI HỌC: KHOÁ — câu mô tả quy tắc trong ke_hoach.md khớp đột biến; KHOÁ — bài thử tramNhan trên kho thiếu cột bước mới nhất; NGUYÊN TẮC (K4) — cột
  bước NNN mà đường chính ghi vào thì tách câu + try/catch; NGUYÊN TẮC (K3) — hằng cửa sổ: ca mép dưới có phần tử thứ N là duy nhất của nhóm;
  NGUYÊN TẮC — mọi NGHI NGỜ của lần soát trước có dòng nhận / không nhận + lý do.
```

### Vòng sửa 2
- Lỗi 1 → ke_hoach.md câu tóm tắt đổi sang "n = số LỆNH"; grep `so_lien|số tờ` cả file: 0 chỗ còn lại.
- Lỗi 2 → tramNhan: UPDATE chính chỉ `may, bao_luc`; ghi `ho_tro` câu riêng trong try/catch chỉ log (khuôn hocDiaChi). Lọc lệnh vẫn theo `hieu` của chính
  lượt hỏi. Ca H10 (DROP COLUMN ho_tro → trạm cũ vẫn nhận bill 200, tom-tat 200) + đột biến BV-32 (đưa lại câu chung → 500).
- Lỗi 3 → ca S6 (lệnh thứ 200 là lệnh duy nhất của đơn → 26 đơn) + đột biến VS-34 (cửa sổ 199).
- Lỗi 4 → ca H9 (ho_tro chuỗi "xhoc_kho" / mảng chữ lạ → không nhận lệnh học khổ, lưu "[]") + đột biến VS-33 (bỏ Array.isArray).
- Nghi ngờ "✓ Đã in" xét theo khối → KHÔNG đổi: phiếu A1 tả dòng gộp của khối "Đã xong gần đây"; lệnh lỗi có khối riêng ngay trên (A4 giữ nguyên) — ghi
  Phát hiện dưới đây để chủ quán chốt.
- Nghi ngờ đếm LỆNH → đã ghi Phát hiện (vòng 1), không đổi thêm.
- Nghi ngờ nhãn "In thử" / "· App" → NHẬN: ca V6 + đột biến VS-35, BV-36.
- Nghi ngờ nút In lại hàng học khổ khi trạm cũ → KHÔNG đổi: hàng chi tiết dùng lại `dong(l)` nguyên khuôn (A2 cấm chép khuôn), máy chủ trả 409 kèm lời
  "Cần cài lại trạm in" (L2) — an toàn, lời rõ.
- Nghi ngờ khoá lượt thử khi lệnh cũ nhất rơi khỏi danh sách → KHÔNG đổi: chỉ làm dòng đang mở tự thu, hiếm, không mất dữ liệu.
- Gọn (ba bảng tên, khoá gán hai bước) → KHÔNG đổi: TEN_LOAI là nhãn nút In thử ("Phiếu pha chế"), TEN_NGAN là nhãn ngắn tóm tắt — hai nghĩa; đã bỏ
  chữ lặp "Học khổ tem" ở vòng 1. Bài thử vượt ngân sách (~300 dòng): phần lớn là ca soát thêm; mã chính trong ngân sách.

## Soát độc lập — lần 3 (/ra-soat, HEAD 912a1b70)
```
KHÔNG ĐẠT (chỉ lỗi NHẸ — đủ điều kiện vòng sửa 4)
Đối chiếu lần 2: cả 4 lỗi ĐÃ SỬA ĐÚNG (ke_hoach.md:28; hangDoiIn.js:281/:283 + H10 + BV-32; S6 + VS-34; H9 + VS-33). Các NGHI NGỜ lần 2 đều có dòng
  nhận / không nhận + lý do, lý do hợp lý.
LỖI TÌM ĐƯỢC:
1. viec/TRAM-GON-1/ke_hoach.md:64, :66, :71 — bảng ca ↔ nghiệm thu thiếu V6 (A1), S6 (A3), H9 + H10 (B3) — lặp lỗi lần 1 lần thứ 3. — K4 hồ sơ + K1 — NHẸ
2. server/utils/hangDoiIn.js:283 — câu ghi ho_tro chạy KHÔNG điều kiện mỗi lượt hỏi việc (nhịp 5 s) → ~17.000 dòng ghi Turso / ngày dù giá trị gần như
   không đổi; khuôn hocDiaChi chỉ ghi khi `doi`. Cách gọn: `… WHERE id = 1 AND ho_tro <> ?` + ca đếm / đột biến. — tối ưu (LUAT §1.3) — NHẸ
NGHI NGỜ: trạm hỏi việc ngay 1,5 s sau GAPDETECT — máy tem còn kéo giấy thì lệnh tem kế tiếp / byte trạng thái có thể lỗi oan (chưa kiểm máy thật — ghi
  CHƯA KIỂM); chữ "Cần cài lại trạm in…" viết hai nơi (index.jsx:141, hangDoiIn.js:108); "Xem tất cả (n đơn)" đếm cả dòng In thử; trên gốc đoạn H của
  bài vòng 2 sập ở H9 — H9/H10 chứng bằng đột biến tất định, đúng luật.
NGHIỆM THU: 11/11 · thiếu: không
CHƯA SOÁT ĐƯỢC: GAPDETECT trên Xprinter thật (kể cả byte trạng thái 1,5 s sau); truy vấn trên Turso thật; cài lại trạm Windows; bộ đột biến lần 3 (dùng
  kết quả phiên chính); npm test mới; ca [D] trên cổng GitHub.
BÀI HỌC: KHOÁ — mỗi mã ca k('XN …') của cong_cu/thu_<VIỆC>.js phải có trong bảng "Ca thử ↔ Nghiệm thu" của ke_hoach.md và ngược lại; NGUYÊN TẮC
  (tối ưu) — việc phụ ghi ở đường hỏi theo nhịp đặt điều kiện "giá trị đổi" ngay trong câu ghi; chép khuôn thì chép cả điều kiện.
```

### Vòng sửa 4 (LUAT §6.5 — lần soát cuối chỉ lỗi NHẸ, không tiền / điểm / ví / lộ tin / ngoài Phạm vi / file Cấm)
- Lỗi 1 → bảng ca ke_hoach.md thêm V6 (A1), S6 (A3), H9, H10, H11 (B3).
- Lỗi 2 → hangDoiIn.js tramNhan: `UPDATE pos_tram_in SET ho_tro = ? WHERE id = 1 AND ho_tro <> ?` (không đổi thì không ghi dòng nào); ca H11 (trigger đếm
  dòng ghi: 2 lượt cùng giá trị → 0, đổi → 1, đổi lại → 2) + đột biến BV-37 (bỏ điều kiện → ✗ H11).
- Nghi ngờ lần 3 không sửa (vòng 4 chỉ sửa lỗi lần soát nêu): GAPDETECT 1,5 s → CHƯA KIỂM của báo cáo; chữ hai nơi / "n đơn" đếm In thử → giữ, nhẹ.
SOÁT LẦN CUỐI: chat soát thay

## Kiểm (bước 6) — kết quả cuối
- `npm test -- --day-du` (HEAD b7026613, sau vòng sửa 4): ĐẾM PASS 210 · FAIL 0 · CẢNH BÁO 1.
  CẢNH BÁO 1 = `! route GET có lệnh ghi (1) — packages.js:196` — có sẵn, file việc này không đụng (Phát hiện).
- `node tu_chay/cong.js chay . 54fc385^ HEAD viec/TRAM-GON-1` (HEAD b7026613): ✓ CỔNG CHẠY ĐẠT, kèm `· CẢNH BÁO A16: cong_cu/thu_TRAMGON1.js chạy trên
  gốc in 34 ca ≠ 42 ca ở head` — bài dừng sớm trên gốc (đoạn H sập ở H9: gốc không có cột ho_tro), đúng trường hợp cổng ghi "bỏ qua"; bằng chứng đỏ
  từng ca + đột biến tất định ở bang_chung_do.txt.
- `node cong_cu/thu_TRAMGON1.js`: 42 đạt · 0 hỏng · Chromium [D] 10/10 (ngoài dòng tổng).
- `python3 viec/TRAM-GON-1/dot_bien.py` (lần 4): ĐỐI CHỨNG XANH 42 đạt · TỔNG 37 đột biến · BẮT 37 · SỐNG 0 · HỎNG 0 · LẠC 0.
- Ngân sách: mã chạy thật +168 / −25 dòng (9 file, phiếu ~200); bài thử thu_TRAMGON1.js 572 dòng + dot_bien.py (phiếu ~300 — vượt, phần lớn là ca
  ba lần soát đòi thêm: S4–S6, G7, V6, H9–H11, M4).

## Nghiệm thu — từng mục một dòng
- A1 gom theo đơn, tóm tắt, giờ / người mới nhất, ✓ / vàng, In thử theo lượt — G1–G4, G6, G7, V4, V6, D1 (thu_TRAMGON1.js); đột biến VS-1, VS-2, VS-4, VS-5,
  BV-6, VS-30, VS-31, VS-35, BV-36.
- A2 bấm mở / thu, hàng chi tiết dùng lại dong(l) có In lại, dòng gộp không nút in, mặc định thu — V2, D2, D3, D4; BV-7.
- A3 5 đơn + "Xem tất cả (n đơn)" / "Thu gọn"; máy chủ theo 30 ĐƠN — G5, V1, V3, D4b, S1–S6; BV-3, VS-8, BV-9, VS-10, VS-11, VS-28, VS-34.
- A4 khối lỗi / chờ / đang in giữ nguyên — D5, D5b; thu_INTHU1 / thu_TRAMINTEM1 / thu_P17 xanh trong npm test.
- A5 390 px không tràn ngang, ô bấm ≥ 44 px — D6.
- B1 nút "Học lại khổ tem" cạnh In thử + chữ nhỏ, cùng quyền, tối đa một lệnh chờ ("đang chờ học khổ") — H1, H6, H6b, H7, Q1, Q2, D7, D8; BV-16, VS-18.
- B2 cùng hàng đợi tới máy TEM (2 và 3 máy), không tạo đơn / tiền, SIZE / GAP / GAPDETECT, lỗi báo không tự in lại — H2, H3, H4, H8, N1, L1, L3, M1–M4;
  VS-17, VS-19, VS-22, VS-23, BV-25, BV-29; nguồn TSPL ở mục "Lệnh TSPL học khổ — nguồn".
- B3 trạm báo ho_tro, POS chỉ giao cho trạm báo; trạm cũ → nút mờ + chữ "Cần cài lại trạm in…" — H0, H5, H9, H10, H11, L2, D7; VS-12, VS-13, BV-14, BV-15,
  BV-20, BV-21, BV-24, BV-32, VS-33, BV-37, VS-27.
- B4 hướng dẫn chủ quán cài lại trạm (7 bước) — mục "Hướng dẫn chủ quán" (chữ đối chiếu khay.ps1 "Tat tram in", cai_tram_in.cmd, index.jsx nút tải).
- C1 bài thử đỏ trên gốc (bang_chung_do.txt 4 đạt · 29 hỏng lần đầu; ca thêm mỗi vòng có dòng đỏ / đột biến tất định), đột biến 37/37, npm test, build
  dist, --day-du, /ra-soat 3 lần + vòng sửa 4, cổng (dòng dưới).
- C2 thao tác thử tay — mục "Thử tay (C2)".

## Bài học
Sự cố của việc này (bước 11.1): npm test lần 1 đỏ 4 mục (3 do kho NÔNG — bài đọc lịch sử git; 1 do thu_TRAMMAC1 C4 khoá 11 nút); đột biến VS-11 SỐNG
lần 1; 3 lần soát tìm 4 + 4 + 2 lỗi nhẹ (bảng ca kế hoạch lệch 3 vòng liền; tóm tắt hai đơn vị; `noi` thiếu chặn ip; ghi ho_tro trong câu chính rồi
ghi mỗi nhịp; hằng cửa sổ chỉ khoá một phía; ho_tro lạ không có ca); người gác chặn ~21 lệnh (B-PHANTICH ×7, B-CD-VITRI ×6, B-CHUONGTRINH ×4,
B-BIMAT-CHU ×2, SED-I, GIT-LENH, GIT-KEO — đều lệnh ghép / chương trình ngoài danh sách; làm lại bằng lệnh đơn); vượt ngân sách bài thử.

KHOÁ (đã làm, trong Phạm vi):
- H10 + BV-32: kho thiếu cột bước mới (DROP COLUMN) → trạm vẫn nhận lệnh thường — khoá "việc phụ không kéo đổ đường chính" cho cột ho_tro.
- H11 + BV-37: cột ghi ở đường hỏi theo nhịp chỉ ghi khi đổi (trigger đếm dòng ghi).
- M4 + BV-29: lệnh gửi byte ra máy in không có IP → lỗi, không nối localhost.
- S5 + S6 (+ VS-28, VS-34): hằng cửa sổ khoá BẰNG cả hai mép.
KHOÁ (đề xuất, NGOÀI Phạm vi — máy không tự làm):
- `tu_chay/cong.js` (hoặc bộ kiểm): mỗi mã ca `k('XN …')` của `cong_cu/thu_<VIỆC>.js` có trong bảng "Ca thử ↔ Nghiệm thu" của `viec/<MÃ>/ke_hoach.md` và
  ngược lại. Ca đỏ: kế hoạch TRAM-GON-1 ở commit 27947915 (thiếu V6, S6, H9, H10) phải đỏ. Lý do: lời dặn "sửa bảng sau khi đổi ca" hỏng 3 vòng liền.
- `tu_chay/skill_lam_viec.md` bước 1 (hoặc bộ kiểm khi bài đọc git log): kho nông (`git rev-parse --is-shallow-repository` = true) → `git fetch -q
  --unshallow origin viec/<MÃ>` luôn, không chỉ khi lệch hai phía; ca đỏ: phiên này — thu_BH2 / thu_SAOLUUDEM1 / thu_NDAPI1 đỏ oan "bad revision".
NGUYÊN TẮC (đề xuất cho KHUON_LOI.md — ngoài Phạm vi):
- K4 — Cột của bước nâng cấp mới mà đường chính (hỏi việc, tạo đơn) GHI vào: tách câu riêng, try/catch chỉ log, đặt điều kiện "chỉ khi đổi" trong câu
  ghi; chép khuôn có sẵn (hocDiaChi) thì chép cả điều kiện. Đã gây: TRAM-GON-1 lần 2 (bước 060–075 hỏng → /may/nhan 500) và lần 3 (~17.000 dòng ghi
  Turso / ngày).
- K1/K4 — Tóm tắt đếm nhiều loại phải MỘT đơn vị, ghi rõ; ví dụ trong phiếu đọc được hai nghĩa thì chọn một + ghi Phát hiện. Đã gây: TRAM-GON-1 lần 1
  (bill đếm liên, tem đếm lệnh).
BỎ:
- thu_TRAMMAC1 C4 khoá cứng số nút — đúng ý bài (chặn thêm nút ngoài phiếu); phiếu thêm nút thì sửa số, một lần.
- Hằng cửa sổ chỉ khoá một phía — K3 đã ghi "ca ngay trên + ngay dưới"; vi phạm luật có sẵn, không cần luật mới.
- Người gác chặn lệnh ghép / chương trình ngoài danh sách — luật đúng, đã làm theo hướng dẫn; không lặp thành lỗi code.
- Stop hook đòi commit + push lúc đang chờ npm test — không làm gì khác quy trình (commit từng file ở bước 7).
Dọn (11.3): không đề xuất xoá lời dặn nào — chưa có phép máy mới thay lời dặn trong KHUON_LOI.md / CLAUDE.md từ việc này.

## Báo cáo 7 mục
```
VIỆC:        TRAM-GON-1 — Trạm in: "Đã xong gần đây" gọn theo đơn + nút "Học lại khổ tem"
ĐÃ SỬA:      server/utils/hangDoiIn.js:21 HOC_KHO (lệnh thử loại hoc_kho, không vào LOAI) · :39 SO_DON_XONG 30 / CUA_SO_XONG 200 · :111 tramHieu
             · :114 quayGuiThu nhận hoc_kho, chặn trạm chưa hỗ trợ (409 TRAM_CHUA_HO_TRO), "đang chờ học khổ" · :171 duLieuHocKho (khổ từ Cài đặt qua
             docBoIn) · :276 tramNhan lọc theo ho_tro của chính lượt hỏi, ghi ho_tro câu riêng chỉ khi đổi (:284) · :329 inLaiLenh cùng kiểm · :388
             tomTat hoc_kho · :401 danhSach theo 30 ĐƠN (CTE, cửa sổ 200 lệnh) ·
             server/nang_cap/075_ho_tro_tram.js — cột pos_tram_in.ho_tro · server/routes/in.js:60 chuyển ho_tro ·
             tram_in/may_in.js:64 tsplHocKho (SIZE / GAP / GAPDETECT) · tram_in/tram_in.js:28 HO_TRO, :119 lệnh học khổ gửi thẳng TSPL (chặn ip trống),
             :139 báo ho_tro · client/src/utils/tramIn.js:85 SO_DON_HIEN 5, :95 gomDonXong · client/src/pages/TramIn/DaXong.jsx (mới, 40 dòng) ·
             client/src/pages/TramIn/index.jsx:138 nút "Học lại khổ tem" (+ chữ nhỏ, mờ khi trạm cũ), :163 dùng DaXong · client/dist build lại ·
             kiem_tra_truoc_khi_giao.js:964 chạy thu_TRAMGON1 · cong_cu/thu_TRAMMAC1.js C4 11 → 12 nút
BÀI THỬ:     cong_cu/thu_TRAMGON1.js trên gốc 54fc385 → ĐỎ 4 đạt · 29 hỏng (máy chủ gốc cắt đơn 9001 còn 1/4 tờ, không có gomDonXong / DaXong /
             hoc_kho); sau vá → XANH 42 đạt · 0 hỏng + Chromium 10/10. Ca thêm ở các vòng sửa đỏ trên gốc hoặc bằng đột biến tất định (bang_chung_do.txt).
             thu_TRAMMAC1.js bản mới trên gốc ĐỎ ở C4 (— 11); sau vá 64 · 0. Đột biến 37/37 BẮT. npm test --day-du 210 · 0.
ĐÃ RÀ K4:    grep "HOC_KHO|tramHieu|themThu|loaiSan|mayCuaTo" hangDoiIn.js → 3 chỗ tạo / giao lệnh học khổ (quayGuiThu, inLaiLenh, tramNhan) đều kiểm hỗ trợ;
             themThu 2 chỗ gọi đã chặn; donHang THU_QUA_HAN + donCho phủ lệnh học khổ · grep "M.noi|M.gui" tram_in/ → 2 đường gửi byte in đều chặn ip trống
             · grep "LOAI" → hoc_kho KHÔNG vào LOAI (themDonApp / quayGuiIn không tạo được) · grep "TEN_LOAI|TEN_TO" index.jsx → dong() dùng TEN_TO cả 2 chỗ.
CHƯA KIỂM:   - GAPDETECT không tham số trên Xprinter Q361U THẬT: máy có kéo vài tem rồi dừng không; trạm hỏi việc lại 1,5 s sau lệnh — nếu máy còn đang kéo
               giấy dò khe, byte trạng thái có thể báo lỗi oan (lệnh học khổ thành "lỗi", thanh đỏ) hoặc tờ tem kế tiếp gửi khi máy chưa dò xong. Gặp thì
               bấm In lại lệnh học khổ / In thử tem.
             - Khổ cài khe 0 mm (giấy liền) mà bấm Học lại khổ tem — chưa biết máy làm gì (Phát hiện).
             - Cài lại trạm trên Windows thật (bước hướng dẫn B4) — chưa chạy trên máy Windows.
             - Điện thoại thật 390 px — chỉ giả lập Chromium.
             - Ca Chromium [D] không chạy trên cổng GitHub (không có Chromium) — BV-26 / VS-27 chỉ bắt ở máy có Chromium.
             - Kế hoạch truy vấn danhSach đo trên SQLite cục bộ, chưa đo số dòng đọc trên Turso thật.
             - Số bước 075 trùng nhánh khác đang mở — máy chỉ thấy nhánh này.
GIT:         b7026613 TRAM-GON-1: trạng thái — soát lần 3, vòng sửa 4, bằng chứng H11
             0c43e7bd TRAM-GON-1: vòng sửa 4 — đột biến BV-37, bảng ca kế hoạch đủ V6 S6 H9 H10 H11
             (+ commit ghi báo cáo này — chỉ viec/TRAM-GON-1/trang_thai.md)
BÀI HỌC:     KHOÁ 6 (4 đã làm: H10, H11, M4, S5/S6 · 2 đề xuất ngoài Phạm vi) · NGUYÊN TẮC 2 (đề xuất KHUON_LOI K4, K1/K4) · BỎ 4 — chi tiết ở ## Bài học
```

✓ CỔNG CHẠY ĐẠT
HEAD ĐÃ KIỂM: b7026613

## Chat POS bàn 49 — ghép main b2fb2e33 + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: c442f3e8
