# MATKHAU-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (29.11.2026)
- Nhánh: `viec/MATKHAU-1`; cây sạch (không dòng sửa dở).
- `git rev-parse --short HEAD FETCH_HEAD`: HEAD `ce442e7` · FETCH_HEAD `ce442e7` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  ce442e7 PHIEU: MATKHAU-1 — App dang nhap bang mat khau, giu 90 ngay, quen PIN dat lai bang ma, quay xoa mat khau — chat ban 42
  d4f446a Merge pull request #113 from pos-tuquyduong/viec/KHO-GON-2
  723fe5b KHO-GON-2: chat ghep main 47094277, HEAD DA KIEM 0ab0e51a — chat ban 42
  ```

## Bước 2–3
- Đã đọc phiếu, CLAUDE.md, KHUON_LOI.md và code thật (danh sách file + dòng trong `ke_hoach.md` mục 1).
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **Chờ duyệt kế hoạch** → dừng ở bước 3.

## Câu hỏi
Q1–Q5 (`ke_hoach.md` mục 7): chủ quán ĐÃ TRẢ LỜI 29.11 — Q1 dùng lại `xoa_pin_khach` · Q2 20 lần sai / IP / 15 phút · Q3 chat kiểm số bước khi gộp ·
Q4 `boCot ['mat_khau_bam']` ở backup.js · Q5 thêm `mat_khau_bam` vào `COT_BI_MAT` + ca M1h. Chat thêm 2 file vào Phạm vi (1cb7a950). Không còn câu hỏi mở.

## Phát hiện
- Bộ chạy nâng cấp (`server/nang_cap/chay.js`): hai bước TRÙNG SỐ (vd `038_mat_khau_khach.js` và `038_giao_app.js` của KH-MUA-2) → bước sau đụng khoá
  `pos_nang_cap.so`, bị coi là "đã chạy" và bỏ qua IM LẶNG — cột không được thêm. Chưa có phép kiểm số trùng (ngoài Phạm vi; xem Q3).
- `server/utils/donThu.js:31` `COT_BI_MAT` sẽ thiếu `mat_khau_bam` → băm mật khẩu lộ qua nhật ký dọn khách (GET /sync/logs). Ngoài Phạm vi → Q5.
  (ĐÃ XỬ LÝ sau khi chủ quán duyệt Q5 — ca M1h + đột biến BV-DONTHU.)
- (soát độc lập + soát bảo mật 29.11) `server/utils/khoiPhuc.js:69` khôi phục sao lưu xoá rồi chèn lại cả bảng `pos_customers` → `phien_so` lùi về số
  lúc sao lưu → token App đã bị thu hồi sau mốc sao lưu (đổi / quầy xoá mật khẩu) dùng lại được tới hạn 90 ngày. Mức Thấp (chỉ chủ quán khôi phục, khi
  sự cố). Đề xuất việc sau: sau khi khôi phục `pos_customers` tăng `phien_so` mọi dòng trong cùng giao dịch (mọi App đăng nhập lại — khớp việc mật
  khẩu đã bị bỏ khỏi tệp sao lưu). Ngoài Phạm vi — không sửa.
- (soát bảo mật 29.11) `server/routes/kh/quay.js` POST /cap-ma: mọi nhân viên (chỉ `authenticate`) cấp được mã đăng nhập App → token có `xm` → trong
  10 phút đặt lại mật khẩu / PIN khách không cần cái cũ. Không mới (trước việc này PUT /pin không cần PIN cũ; phiếu B2 cho phép mã quầy), nhưng PIN là
  khoá trừ tài khoản. Chủ quán cân nhắc việc sau: gắn quyền cho /cap-ma, hoặc token từ mã quầy không mang `xm`. quay.js thuộc mục Cấm — không sửa.

## Soát kế hoạch (agent phụ chỉ đọc)
- Bắt: sót `donThu.js:31` (→ Q5), sót `thu_KH1.js:238`, thiếu ca D1 (PHIEN_BAN + nhật ký), D2, E1 đỏ, E4 thử tay, chữ ký `themCot` — đã bổ sung vào ke_hoach.md.

## Bộ kiểm
- Stop hook báo đỏ thu_BH2 G1 / thu_NDAPI1 A2: `fatal: bad revision 'cbbb809..HEAD'` — kho NÔNG (`is-shallow-repository` true), không phải lỗi code.
  `git fetch -q --unshallow origin viec/MATKHAU-1` (chỉ tải lịch sử) → `npm test`: PASS 136 · FAIL 0 · CẢNH BÁO 1.

## Bước 4–7 (làm tiếp sau duyệt, 29.11)
- Đồng bộ: hook mở phiên kéo 280fe510 → 1cb7a950 (PHIEU thêm Phạm vi). Nhánh `viec/MATKHAU-1`, cây sạch.
- **Đổi so với kế hoạch (P3 — đếm sai):** KHÔNG thêm bảng mới. Bảng mới có cột `sdt` sẽ làm đỏ `thu_KHSDT1` D14 (bảng có SĐT phải nằm trong danh
  sách dọn của `donThu.js`) và `thu_SAOLUU2` D2c (mọi bảng phải trong `BACKUP_TABLES` của `backup.js`) — cả hai buộc sửa `donThu.js` / `backup.js`
  vượt phần "CHỈ" chủ quán duyệt. Thay bằng bảng SẴN CÓ `pos_kh_lan_thu` với `loai = 'mat_khau_sai'` (đã nằm trong danh sách dọn + sao lưu);
  `maKhach.giuLuotNhanMa` thêm `loai <> 'mat_khau_sai'` để lượt sai mật khẩu không ăn trần nhận mã bill (ca K5g + đột biến BV-LOAI-NHAN-BILL).
  Bước nâng cấp `038_mat_khau_khach.js` chỉ thêm 2 cột (`mat_khau_bam`, `phien_so`).
- **Gắn cửa:** 3 dòng route viết thẳng ở `index.js` gọi hàm của `matKhau.js` (không gắn router con — bài hợp đồng quét tĩnh index.js và đỏ
  với router con không đường).
- Bài thử viết TRƯỚC: `cong_cu/thu_MATKHAU1.js` commit f4508aab, chạy trên code chưa vá → 19 đạt · 69 hỏng. Bản cuối trên gốc → 20 · 70
  (`bang_chung_do.txt`). Sau vá: 94 đạt · 0 hỏng.
- Bài cũ sửa (hành vi chủ quán duyệt đổi — LUAT §6.8, đều ĐỎ trên gốc, không thuộc `## Bài thử cũ sửa`): `thu_KH1.js` A3 (90 ngày) + E1 (danh sách
  trắng /toi thêm `co_mat_khau` — §6.7) · `thu_KHAPI3.js` D1 (90 ngày) · `thu_P3.js` E7 (đổi PIN cần `pin_cu`) · `thu_HOPDONG_KH.js` (NGUON_MA thêm
  matKhau.js / matKhauKhach.js / kiemPin; thân 2 cửa mới; thay token sau PUT /mat-khau; I3 dò mã mới).
- `npm test -- --day-du` (HEAD 4d630bf2): **PASS 141 · FAIL 0 · CẢNH BÁO 1** (cảnh báo có từ trước). Lần đầu đỏ 3: thu_KH1 E1 (danh sách trắng),
  thu_KHAPI3 C4b + thu_KHO2a E6b (bước 038 chạy trên kho chưa có bảng khách → thêm vế bỏ qua như bước 003).

## Đột biến (`viec/MATKHAU-1/dot_bien.py`, đối chứng 94 đạt · 0 hỏng) — 41/41 BẮT
| Chỗ vá | Đột biến |
|---|---|
| matKhauKhach.soMatKhau: so băm giả | BV-BAM-GIA |
| … giữ lượt TRƯỚC khi so | VS-GIU-SAU-SO |
| … đúng → xoá đếm | BV-XOA-DEM |
| … chuẩn hoá NFC | BV-NFC |
| maKhach GIOI_HAN.MK_SAI_SDT 5 | VS-SAI-6, VS-SAI-4 |
| maKhach trần IP 20 | BV-IP, VS-IP-21, VS-IP-19 |
| maKhach cửa sổ 15 phút | VS-KHOA-14, VS-KHOA-16 |
| maKhach.giuLuotNhanMa bỏ loai mat_khau_sai | BV-LOAI-NHAN-BILL |
| luatMatKhau: trùng SĐT / 72 byte / ký tự lặp | VS-TRUNG-SDT-0, VS-72, VS-72-CHAN, VS-YEU-LAP |
| matKhau.doiMatKhau: cần mật khẩu cũ | BV-MK-CU |
| datMatKhau: điều kiện lần đầu trong câu ghi (đua) | BV-LAN-DAU-DUA (chạy 3 lần: 3/3 BẮT) |
| SĐT chỉ từ token | VS-SDT-THAN |
| datMatKhau tăng phien_so | BV-PHIEN |
| khachAuth so pv | BV-PHIEN-MW |
| dangNhap ký pv | BV-DN-PV |
| xac-minh ký xm | BV-XM-KY |
| XAC_MINH_PHUT 10 | VS-XM-11, VS-XM-9 |
| gia-han không chép xm | BV-XM-GIA-HAN |
| hạn token 90 ngày (khachAuth.js) | VS-HAN-30 |
| /toi co_mat_khau | BV-CO-MK-TOI |
| doiPin: cần pin_cu / kiemPin / dạng trước / xm | BV-PIN-CU, BV-PIN-CU-KIEM, VS-PIN-DANG-SAU, BV-XM-PIN |
| customers.js checkPermission('xoa_pin_khach') | BV-QUYEN-XOA |
| xoaMatKhau tăng phien_so / chỉ khi có mật khẩu | BV-PHIEN-XOA, VS-XOA-KHONG-CO-MK |
| pinKhach.boMat bỏ mat_khau_bam | BV-BOMAT |
| donThu COT_BI_MAT | BV-DONTHU |
| backup boCot | BV-SAOLUU |
| XoaMatKhauApp: xác nhận / da_xoa · Customers.jsx hasPermission | BV-NUT-XAC-NHAN, VS-NUT-DA-XOA, BV-NUT-QUYEN |

Tên đột biến (đủ): BV-BAM-GIA, VS-GIU-SAU-SO, BV-XOA-DEM, BV-NFC, VS-SAI-6, VS-SAI-4, BV-IP, VS-IP-21, VS-IP-19, VS-KHOA-14, VS-KHOA-16,
BV-LOAI-NHAN-BILL, VS-TRUNG-SDT-0, VS-72, VS-72-CHAN, VS-YEU-LAP, BV-MK-CU, BV-LAN-DAU-DUA, VS-SDT-THAN, BV-PHIEN, BV-PHIEN-MW, BV-DN-PV,
BV-XM-KY, VS-XM-11, VS-XM-9, BV-XM-GIA-HAN, VS-HAN-30, BV-CO-MK-TOI, BV-PIN-CU, BV-PIN-CU-KIEM, VS-PIN-DANG-SAU, BV-XM-PIN, BV-QUYEN-XOA,
BV-PHIEN-XOA, VS-XOA-KHONG-CO-MK, BV-BOMAT, BV-DONTHU, BV-SAOLUU, BV-NUT-XAC-NHAN, BV-NUT-QUYEN, VS-NUT-DA-XOA.
Lượt đầu 40/41: BV-XM-PIN LẠC (xoá dòng `if` để lại `else if` mồ côi — bài sập cú pháp) → sửa đột biến thành `if (false)`, chạy lại: BẮT.

## Soát độc lập (/ra-soat) — lần 1, HEAD 33be1341 — báo cáo nguyên văn
```
ĐẠT

LỖI TÌM ĐƯỢC:
1. server/utils/pinKhach.js:26 — chú thích JSDoc của datPin bị bỏ lại phía trên JSDoc của kiemDangPin (dòng 27): hai khối chú thích chồng nhau,
   datPin (dòng 34) không còn chú thích nào. Chú thích nằm sai chỗ là khẳng định sai — K1 (TU-CHAY-6). Sửa: dời dòng 26 xuống ngay trên `async function datPin`.
2. server/routes/kh/index.js:262 — chú thích ghi "Token cũ KHÔNG thu hồi (JWT không lưu ở máy chủ; sổ phiên là KH-TACH-1)". Từ MATKHAU-1 câu này sai:
   đặt / đổi / xoá mật khẩu làm phien_so tăng → token cũ 401 (middleware/khachAuth.js:43). Chưa sửa câu cùng nghĩa — K1/K4.
   (Hợp đồng đã sửa đúng câu của mình bằng vế "Đổi / quầy xoá mật khẩu → mọi token cũ 401 ngay (v22)".)
3. server/routes/kh/matKhau.js:56–61 — App gửi `pin_cu` khi khách CHƯA có PIN → kiemPin trả CHUA_CO_PIN 400 (pinKhach.js:50) → không đặt được PIN lần đầu.
   Nếu màn App luôn có ô "PIN cũ" thì luồng hợp lệ "đặt PIN lần đầu" bị chặn oan. Không có ca thử cho trường hợp này
   (grep CHUA_CO_PIN trong cong_cu/thu_MATKHAU1.js → 0 chỗ). Hợp đồng có ghi hành vi này. — K5.
   Cách gọn: chỉ kiểm pin_cu khi laBam(req.khach.pin_code), chưa có PIN thì bỏ qua pin_cu; thêm một ca K5.
4. Hồ sơ lệch code — K1: ke_hoach.md mục P7 ghi "Không đổi pinKhach.js ngoài boMat", nhưng code thêm kiemDangPin và xuất thêm laBam
   (pinKhach.js:28, :85). trang_thai.md "Bước 4–7" chỉ ghi phần đổi P3 và cách gắn cửa, không ghi phần này. Hành vi vẫn đúng: có ca P1f và đột biến VS-PIN-DANG-SAU.

NGHI NGỜ:
- server/routes/backup.js:435+ (/restore) — khôi phục xoá rồi chèn lại cả bảng pos_customers, nên phien_so quay về giá trị lúc sao lưu.
  Token đã bị thu hồi sau mốc sao lưu (vd quầy bấm "Xoá mật khẩu App" vì khách mất máy) có pv bằng số cũ → sống lại nếu còn hạn 90 ngày.
  Chỉ chủ quán khôi phục, hiếm xảy ra. Mình chưa chạy thử. Đáng nêu cho /soat-bao-mat. Cách khoá gợi ý: khôi phục thì tăng phien_so của mọi khách.
- server/routes/kh/quay.js:16 — POST /cap-ma chỉ cần `authenticate`, nên mọi nhân viên cấp được mã → xác minh → token có xm
  → trong 10 phút đổi PIN (và mật khẩu) của khách mà không cần cái cũ. Phiếu B2 cho phép mã quầy, và trước việc này PUT /pin còn không cần PIN cũ,
  nên đây không phải lỗi mới. Nhưng PIN là khoá trừ ví, nên để /soat-bao-mat xem có nên giới hạn ai được cấp mã không.
- Quên CẢ mật khẩu lẫn PIN: PUT /mat-khau tăng phien_so và trả token không có xm (ca P2d) → muốn đặt lại PIN không cần PIN cũ thì phải xin mã lần nữa.
  BAO_APPKH.md mục 3–4 không dặn App làm PIN trước rồi mới đến mật khẩu (hoặc xin mã lại). Chỉ là chỗ thiếu trong tài liệu.
- Khoá 5 lần sai tính theo SĐT, không theo cặp SĐT + IP: người lạ biết SĐT có thể khoá lối mật khẩu của khách 15 phút một lần, và chặn luôn việc
  "đổi mật khẩu có mật khẩu cũ". Chủ quán đã chấp nhận ở Q2 (ke_hoach.md mục 7); khách vẫn đăng nhập bằng mã được. Chỉ ghi lại.

NGHIỆM THU:    14/15 mục có bằng chứng · mục thiếu: không (E4 một phần CHƯA TỚI BƯỚC)
  A1 ca M1a–M1e, M1i + đột biến VS-TRUNG-SDT-0 / VS-72 / VS-72-CHAN / VS-YEU-LAP / BV-NFC ✓
  A2 M2a–M2i + BV-BAM-GIA, VS-SAI-6/4, BV-IP, VS-IP-21/19, VS-KHOA-14/16, BV-XOA-DEM, VS-GIU-SAU-SO ✓
  A3 M3a–M3j + BV-MK-CU, BV-PHIEN, BV-PHIEN-MW, BV-LAN-DAU-DUA ✓
  A4 M4a, M4b ×3 + VS-HAN-30 ✓
  A5 M5a, M5b + BV-CO-MK-TOI ✓
  B1 P1a–P1f + BV-PIN-CU, BV-PIN-CU-KIEM, VS-PIN-DANG-SAU ✓
  B2 P2a–P2d, K5f + BV-XM-PIN, BV-XM-KY, VS-XM-11/9, BV-XM-GIA-HAN ✓
  C1 Q1a–Q1g, G1–G5 + BV-QUYEN-XOA, BV-NUT-*, BV-BOMAT ✓
  C2 Q2a + BV-PHIEN-XOA ✓
  D1 HOP_DONG v22 (ghi chú, bảng cửa, máy đọc, nhật ký) + M-D0, M-D1 + thu_HOPDONG_KH.js xanh trong --day-du ✓
  D2 viec/MATKHAU-1/BAO_APPKH.md ✓ (thiếu ý đã nêu ở NGHI NGỜ)
  E1 thu_MATKHAU1.js đỏ trên gốc (bang_chung_do.txt), có M3i/P1e (A không đổi được của B), M2b, M2d/e/f, M3g, Q1a, M1f ✓
  E2 K5a, K5b, P1a, M4b, K5e ✓
  E3 đủ 6 đột biến phiếu đòi (BV-BAM-GIA, VS-SAI-6, BV-MK-CU, BV-PHIEN, BV-PIN-CU, BV-QUYEN-XOA), có đối chứng ✓
  E4 npm test / --day-du xanh (tự chạy); /ra-soat = bản này; 3 thao tác thử tay ở ke_hoach.md:108;
     /soat-bao-mat và `node tu_chay/cong.js chay` CHƯA TỚI BƯỚC.

CHƯA SOÁT ĐƯỢC:
- Hành vi /restore với phien_so (chỉ đọc code, chưa chạy).
- Turso thật: beginTransaction / ALTER NOT NULL DEFAULT trên libsql cloud. Bài chạy trên file libsql cục bộ.
- Màn quầy trên điện thoại thật (window.confirm) — để chủ quán thử tay.
- `tu_chay/cong.js chay` và /soat-bao-mat chưa chạy.
- Không đo thời gian thật trên mạng. Bài chỉ đếm số lần so băm, nên lệch thời gian do truy vấn CSDL (có khách / không có khách) chưa đo.

Chỗ có thể làm gọn hơn (mục 8):
- server/utils/matKhauKhach.js:66–79 — datMatKhau mở giao dịch chỉ để đọc lại phien_so sau UPDATE. Gọn hơn: một câu `UPDATE … RETURNING phien_so`
  (libsql hỗ trợ), hoặc tính pv = phienSo(kh) + 1 khi changes = 1 (câu ghi đã tăng tương đối).
- Hằng số mật khẩu nằm hai nơi: MK_SAI_SDT / MK_SAI_IP / MK_KHOA_PHUT ở maKhach.js:32–34, còn TOI_THIEU / TOI_DA_BYTE / XAC_MINH_PHUT ở matKhauKhach.js:20–25.
  Không trùng định nghĩa, nhưng người sau phải mở hai file — chấp nhận được vì dùng lại khuôn giuLuotNhanMa.
- Ngoài ra không thấy phần lan man ra ngoài phiếu. Code ~290 dòng, trong ngân sách.

BÀI HỌC:
- KHOÁ: mỗi lần đổi chữ ký hàm, bài quét chú thích nên bắt JSDoc mồ côi (hai khối /** liền nhau không có code ở giữa) — lỗi 1.
- KHOÁ: thêm trường tuỳ chọn để "đổi X cần X cũ" (pin_cu, mat_khau_cu) → bắt buộc có ca K5 "gửi trường đó khi CHƯA có X" — lỗi 3.
- NGUYÊN TẮC (K4): thêm cơ chế thu hồi phiên bằng cột đếm → rà mọi đường ghi đè cả hàng (khôi phục sao lưu, nhập lại, dọn dữ liệu) có làm cột
  đếm LÙI không. Cột đếm lùi = phiên cũ sống lại.
- NGUYÊN TẮC (K1): làm khác kế hoạch ở BẤT KỲ file nào thì ghi vào mục "Đổi so với kế hoạch" của trang_thai.md, không chỉ phần lớn — lỗi 4.
```

### Xử lý soát lần 1 (vòng sửa 1)
- Lỗi 3 (K5): ca P1g viết TRƯỚC (e606e810) → ĐỎ "HTTP 400 · CHUA_CO_PIN" (94 đạt · 1 hỏng) → vá `matKhau.js` doiPin: chỉ kiểm `pin_cu` khi
  `laBam(req.khach.pin_code)` → 95 đạt · 0 hỏng. Đột biến mới BV-PIN-CU-CHUA-CO: BẮT (P1g). Hợp đồng + BAO_APPKH sửa theo.
- Lỗi 1, 2 (K1): dời JSDoc datPin xuống đúng hàm; sửa chú thích /gia-han ở index.js (đặt / đổi / xoá mật khẩu làm token cũ 401).
- Lỗi 4 (K1) — **ĐỔI SO VỚI KẾ HOẠCH (đủ mọi file):** (a) P3 đếm sai: bảng sẵn có pos_kh_lan_thu thay bảng mới (ghi ở "Bước 4–7");
  (b) P5: 3 dòng route ở index.js thay cho `router.use` một router con (ghi ở "Bước 4–7"); (c) P7: `pinKhach.js` thêm `kiemDangPin` (MỘT vị
  từ dạng PIN cho datPin + cửa đổi PIN App, kiểm trước khi tốn lượt PIN cũ) và xuất `laBam` (matKhauKhach + matKhau.js dùng lại) — kế hoạch ghi
  "không đổi ngoài boMat"; (d) `maKhach.js` thêm hằng số MK_* + `giuLuotMatKhau` / `xoaDemMatKhau` (kế hoạch để hàm giữ lượt trong matKhauKhach.js);
  (e) thêm ca G1–G5 (nút quầy, esbuild) + cờ `--may-chu` cho đột biến; (f) bước 038 có vế bỏ qua khi chưa có bảng khách.
- Nghi ngờ "quên cả mật khẩu lẫn PIN": BAO_APPKH.md mục 4 thêm dặn đặt PIN trước. Hai nghi ngờ /restore và /cap-ma → chuyển /soat-bao-mat (bước 8b).
- Không làm "gọn hơn" datMatKhau (RETURNING): giao dịch hiện tại đúng và có đột biến khoá; đổi lúc này thêm rủi ro không đo được trên Turso.

## Soát bảo mật
/soat-bao-mat (HEAD 735d1d47, diff ce442e75^..HEAD): bước 2 tìm được **0** lỗ hổng (mức Cao / Trung bình, tin cậy ≥ 0.8) → không có gì để lọc ở
bước 3 → sau lọc **0**. Báo cáo nguyên văn của subagent tìm lỗ hổng:

```
Tóm tắt: mình không tìm thấy lỗ hổng mức Cao hay Trung bình đạt ngưỡng tin cậy trên 0.8. Không có mục nào cần chặn nhánh viec/MATKHAU-1 (diff ce442e75^..HEAD, phần server/). Hai nghi ngờ của phiên trước mình xét như dưới đây; (a) có thật nhưng chỉ ở mức Thấp.

# Không tìm thấy lỗ hổng (mức Cao/Trung bình, tin cậy ≥ 0.8)

## Những gì đã đọc và thấy đúng
- **Token có kèm số phiên (pv)** — `server/middleware/khachAuth.js:43-55`. Mỗi lần dùng token, máy chủ so pv với `phien_so` đọc từ CSDL. `xm` (giờ vừa xác minh mã) nằm trong token do máy chủ ký nên không giả được. Gia hạn (`kh/index.js` gia-han) bỏ `xm`, giữ nguyên pv.
- **Đăng nhập bằng mật khẩu** — `utils/matKhauKhach.js` soMatKhau/dangNhapMatKhau, `maKhach.js` giuLuotMatKhau.
  - Mỗi lần thử được giữ lượt trước khi so mật khẩu, trần đếm và lệnh chèn nằm trong một câu SQL, kiểm `changes`. Trần: 5 lần sai mỗi SĐT, 20 lần mỗi IP, trong 15 phút.
  - SĐT không có tài khoản cũng bị đếm, vẫn chạy một lần bcrypt (so với băm giả BAM_GIA), trả cùng mã MAT_KHAU_SAI → không dò được SĐT nào có tài khoản.
  - Câu trả ra đi qua danh sách trắng hoSo.
- **PUT /mat-khau** (`routes/kh/matKhau.js:270-287`):
  - Đặt lần đầu: câu ghi tự giữ điều kiện "chưa có mật khẩu".
  - Đổi: cần mật khẩu cũ (có đếm sai) hoặc token vừa xác minh mã trong 10 phút.
  - Đổi xong tăng `phien_so` trong cùng câu ghi và trả token mới.
- **PUT /pin** (`matKhau.js:290-308`):
  - Có PIN mà không gửi pin_cu → lanDau → PIN_DA_CO → CAN_PIN_CU.
  - pin_cu đi qua kiemPin, có đếm và khoá.
  - Chặt hơn trước: trước việc này đổi PIN không cần PIN cũ.
- **Quầy xoá mật khẩu** (`routes/customers.js:106`): có `authenticate` + `checkPermission('xoa_pin_khach')`, có ghi nhật ký, tăng phiên.
- **Lộ băm `mat_khau_bam`:**
  - Mọi câu trả của /customers đi qua boMat (`pinKhach.js:536-546`); GET /v2 dùng docKhach (chọn trường).
  - Nhật ký xoá khách (registrations) dùng danh sách trắng COT_NHAT_KY_KHACH; bản chụp donThu che cột qua COT_BI_MAT.
  - Sao lưu dùng boCot, áp cho cả export-all, export/:table và tu-dong (`backup.js:31-49`).
  - Không thấy đường nào khác trả cả dòng pos_customers ra ngoài (đã grep `SELECT *` và `x.*`).

## Xét hai nghi ngờ của phiên trước

### (a) Khôi phục sao lưu làm sống lại token đã bị thu hồi — có thật, mức Thấp, tin cậy 5/10, không báo là lỗ hổng
- `server/utils/khoiPhuc.js:69` xoá cả bảng rồi chèn lại các cột có trong tệp. Vì vậy `phien_so` lùi về số lúc sao lưu.
- Hệ quả: một token từng bị thu hồi sau mốc sao lưu (khách đổi mật khẩu hoặc quầy xoá mật khẩu) dùng lại được. Mật khẩu thì bị xoá trắng, vì boCot không xuất băm.
- Để khai thác cần đủ ba điều: kẻ xấu đang giữ token cũ, khách đã đổi mật khẩu sau mốc sao lưu, và chủ quán bấm khôi phục (cửa chỉ cho owner, dùng khi sự cố).
- Đề xuất làm cứng (không bắt buộc): sau khi khôi phục pos_customers, tăng `phien_so` (vd `phien_so = COALESCE(phien_so,0)+1` cho mọi dòng) trong cùng giao dịch. Như vậy mọi phiên App phải đăng nhập lại, khớp với việc mật khẩu đã bị xoá.

### (b) /cap-ma mở cho mọi nhân viên → mã → token có xm → đổi PIN/mật khẩu — không phải lỗ mới, không báo
- `server/routes/kh/quay.js:16` không có trong diff; `authenticate` + mã quầy cho đăng nhập trọn tài khoản App đã có từ trước.
- Trước việc này, PUT /pin không cần PIN cũ, nên nhân viên cầm mã đã đổi được PIN rồi. PR thu hẹp chỗ này lại: chỉ còn được đổi trong 10 phút sau khi xác minh mã.
- Phiếu B2 cho phép đường "mã quầy → đặt lại".
- Nếu chủ quán muốn đóng hẳn đường nhân viên chiếm tài khoản khách, đó là một việc riêng: gắn checkPermission cho /cap-ma, hoặc không gắn xm vào token có nguồn từ mã quầy.

## Những gì mình chưa kiểm
- Không chạy bài thử, không chạy thử ca khai thác nào. Mọi nhận định trên chỉ dựa vào đọc code.
- Chỉ đọc phần server của diff. Không soát client/dist và các bài thử trong cong_cu/ (ngoài phạm vi bảo mật).
```

Số lỗi: trước lọc 0 · sau lọc 0. Hai điểm (a), (b) → `## Phát hiện` (ngoài Phạm vi: `server/utils/khoiPhuc.js`, `server/routes/kh/quay.js` — quay.js nằm trong mục Cấm của phiếu).
SOÁT BẢO MẬT: ĐẠT

## Kiểm cuối (sau vòng sửa 1 + soát bảo mật)
- `python3 viec/MATKHAU-1/dot_bien.py` (HEAD 4eb05a33): đối chứng 95 đạt · 0 hỏng · **42/42 BẮT** (thêm BV-PIN-CU-CHUA-CO).
- `npm test -- --day-du`: **PASS 141 · FAIL 0 · CẢNH BÁO 1** (cảnh báo có từ trước); mục D: dist khớp src.

## Nghiệm thu — đếm từng mục
| Mục | Bằng chứng |
|---|---|
| A1 luật + băm, không trả / log | thu_MATKHAU1 M1a–M1e, M1i, M1f (9 đường), M1g (log), M1h (nhật ký dọn), M1j (sao lưu); N1 (bước 038 chỉ thêm cột); đột biến VS-TRUNG-SDT-0, VS-72, VS-72-CHAN, VS-YEU-LAP, BV-NFC, BV-BOMAT, BV-DONTHU, BV-SAOLUU |
| A2 đăng nhập mật khẩu, cùng lời sai, 5 lần / 15 phút, SĐT + IP | M2a–M2i; BV-BAM-GIA, VS-GIU-SAU-SO, VS-SAI-6/4, BV-IP, VS-IP-21/19, VS-KHOA-14/16, BV-XOA-DEM, BV-DN-PV |
| A3 đặt / đổi / quên, phiên cũ hết | M3a–M3j; BV-MK-CU, BV-LAN-DAU-DUA (3/3), VS-SDT-THAN, BV-PHIEN, BV-PHIEN-MW, BV-XM-KY, VS-XM-11/9 |
| A4 token 90 ngày, token cũ chạy | M4a, M4b ×3; VS-HAN-30; thu_KH1 A3, thu_KHAPI3 D1 |
| A5 `/toi` co_mat_khau | M5a, M5b; BV-CO-MK-TOI; thu_KH1 E1 |
| B1 đổi PIN cần PIN cũ, lần đầu như cũ | P1a–P1g; BV-PIN-CU, BV-PIN-CU-KIEM, VS-PIN-DANG-SAU, BV-PIN-CU-CHUA-CO; thu_P3 E7 |
| B2 quên PIN — xm 10 phút | P2a–P2d, K5f; BV-XM-PIN, BV-XM-GIA-HAN, VS-XM-11/9 |
| C1 nút quầy, quyền, nhật ký, không xem | Q1a–Q1g, G1–G5; BV-QUYEN-XOA, VS-XOA-KHONG-CO-MK, BV-NUT-XAC-NHAN, BV-NUT-QUYEN, VS-NUT-DA-XOA |
| C2 xoá → phiên cũ hết | Q2a; BV-PHIEN-XOA |
| D1 hợp đồng v22 | HOP_DONG_API_KH.md (Ghi chú v22, bảng cửa, máy đọc, nhật ký); M-D0, M-D1; thu_HOPDONG_KH 110/0 |
| D2 thư App KH | viec/MATKHAU-1/BAO_APPKH.md (tài liệu — không bài thử) |
| E1 bài thử đỏ trên gốc, đủ ca bắt buộc | bang_chung_do.txt (gốc 20/70 → 21/70 bản cuối; vá 95/0) |
| E2 K5 | K5a, K5b, P1a, P1g, M4b, K5e, K5g |
| E3 đột biến có đối chứng | dot_bien.py 42/42, đối chứng 95/0 |
| E4 soát + cổng + thử tay | /ra-soat ĐẠT (mục trên), SOÁT BẢO MẬT: ĐẠT, npm test / --day-du xanh, `cong.js chay` (dưới), thử tay (dưới) |

## Thử tay cho chủ quán (3 thao tác, trên quầy thật sau khi gộp)
1. Đăng nhập quầy bằng tài khoản **quản lý** → Khách hàng → mở một khách → bấm **"Xoá mật khẩu App"** → hộp hỏi hiện ra → bấm Đồng ý → thấy báo
   "Đã xoá mật khẩu App…" (khách chưa đặt mật khẩu thì báo "chưa đặt mật khẩu App").
2. Đăng nhập quầy bằng tài khoản **nhân viên** → mở cùng khách đó → **không thấy** nút "Xoá mật khẩu App".
3. (Khi App KH làm xong KH-MK-1) điện thoại khách đang đăng nhập App → quầy bấm xoá như bước 1 → App bị đăng xuất, đăng nhập bằng mã rồi đặt lại được.

## Bài học
Sự cố gom được: (1) kế hoạch thêm bảng mới → phát hiện khi viết code rằng hai bài canh "mọi bảng" (thu_KHSDT1 D14, thu_SAOLUU2 D2c) sẽ đòi sửa
`donThu.js` / `backup.js` vượt phần chủ quán duyệt → đổi thiết kế; (2) người gác chặn 12 lần — B-BIMAT-CHU ×5 (heredoc / script có `HAN_TOKEN`,
`KH_TOKEN_SAI`), B-PHANTICH ×2 (ghi kết quả ra file bằng lệnh), SED-I, B-CHUONGTRINH (`for`), GIT-LENH (`ls-remote`) — đều làm lại đúng cách hướng
dẫn; (3) soát độc lập bắt 4 lỗi nhẹ (chú thích mồ côi, chú thích sai, `pin_cu` khi chưa có PIN chặn oan, hồ sơ lệch kế hoạch); (4) đột biến
BV-XM-PIN lạc vì làm hỏng cú pháp; (5) bước 038 đỏ trên kho chưa có bảng khách (thu_KHAPI3 C4b, thu_KHO2a E6b).

- **KHOÁ (đề xuất, ngoài Phạm vi chạy được):** phép kiểm "JSDoc mồ côi" (hai khối `/** … */` liền nhau không có code giữa) trong
  `kiem_tra_truoc_khi_giao.js`. Đo hôm nay: đã có 2 file mắc (`server/utils/diemThat.js`, `server/utils/giaoHang.js` — giaoHang thuộc mục Cấm của
  phiếu này) → thêm phép bây giờ thì bộ kiểm đỏ. Đề xuất phiếu HOC: dọn 2 chỗ đó rồi thêm phép, ca đỏ = bản sao pinKhach.js trước vòng sửa 1 (e606e810).
- **KHOÁ (đề xuất, `KHUON_LOI.md` K5 — ngoài Phạm vi):** thêm trường tuỳ chọn "cái cũ" để đổi X (`pin_cu`, `mat_khau_cu`) → bắt buộc có ca "gửi trường đó
  khi CHƯA có X" (MATKHAU-1 P1g: màn App luôn có ô PIN cũ → đặt PIN lần đầu bị chặn oan `CHUA_CO_PIN`).
- **NGUYÊN TẮC (đề xuất `KHUON_LOI.md` K4 — ngoài Phạm vi):** "Thêm bảng mới → grep các bài canh MỌI bảng (thu_KHSDT1 D14 danh sách dọn, thu_SAOLUU2
  D2c danh sách sao lưu) TRƯỚC khi chốt kế hoạch; dùng lại bảng đếm sẵn có nếu đủ" (đã gây: kế hoạch MATKHAU-1 P3 phải đổi giữa chừng).
  Và: "Thu hồi phiên bằng cột đếm → rà mọi đường ghi đè cả hàng (khôi phục sao lưu, nhập lại) có làm cột LÙI không" (MATKHAU-1: khoiPhuc.js:69).
  KHUON_LOI.md hiện 119 / 120 dòng (`khuon_loi_toi_da`) — thêm phải gộp, nên để chat soát gom.
- **NGUYÊN TẮC (đề xuất K1):** làm khác kế hoạch ở BẤT KỲ file nào thì ghi vào mục "Đổi so với kế hoạch" — lỗi 4 của soát độc lập.
- **BỎ:** người gác chặn chữ `TOKEN` / `SECRET` trong heredoc — luật đã có trong skill (dùng Edit / Write), máy vi phạm do quên, không cần luật mới.
- **BỎ:** đột biến xoá dòng `if` làm hỏng `else if` — một lần; luật "bài sập ≠ BẮT" của dot_bien.py đã bắt đúng (LẠC).
- **BỎ:** bước 038 thiếu vế "chưa có bảng khách" — bước 003 có sẵn khuôn, hai bài thử cũ bắt ngay ở lần chạy đầu (khoá đã làm việc).

## Báo cáo (CLAUDE.md §7)
```
VIỆC:        MATKHAU-1 — App đăng nhập bằng mật khẩu, giữ 90 ngày, quên PIN đặt lại bằng mã, quầy xoá mật khẩu
ĐÃ SỬA:      server/utils/matKhauKhach.js (mới) — luật, so (băm giả, NFC), đặt / đổi (tăng phien_so), xoá quầy, vuaXacMinh (xm 10 phút)
             server/routes/kh/matKhau.js (mới) — POST /dang-nhap/mat-khau, PUT /mat-khau, PUT /pin (đổi cần pin_cu hoặc xm)
             server/routes/kh/index.js — 3 dòng route; xac-minh ký xm; gia-han giữ pv; /toi co_mat_khau; bỏ khối PUT /pin cũ
             server/middleware/khachAuth.js — hạn 90 ngày; token mang pv; so pv với phien_so (token cũ không pv = 0)
             server/utils/maKhach.js — MK_SAI_SDT 5 · MK_SAI_IP 20 · MK_KHOA_PHUT 15; giuLuotMatKhau / xoaDemMatKhau (pos_kh_lan_thu loai mat_khau_sai);
               giuLuotNhanMa không đếm loai đó
             server/utils/pinKhach.js — kiemDangPin (dạng PIN một vị từ), boMat bỏ mat_khau_bam + co_mat_khau, xuất laBam
             server/routes/kh/loi.js — 5 mã: MAT_KHAU_SAI, MAT_KHAU_YEU, MAT_KHAU_TRUNG_SDT, CAN_MAT_KHAU_CU, CAN_PIN_CU
             server/routes/customers.js — POST /phone/:phone/xoa-mat-khau (checkPermission xoa_pin_khach)
             server/nang_cap/038_mat_khau_khach.js (mới) — cột mat_khau_bam, phien_so
             server/utils/donThu.js — COT_BI_MAT + mat_khau_bam (Q5) · server/routes/backup.js — boCot mat_khau_bam (Q4)
             client/src/components/XoaMatKhauApp.jsx (mới) + pages/Customers.jsx (chỉ khi có quyền) + client/dist build
             HOP_DONG_API_KH.md v22 · viec/MATKHAU-1/BAO_APPKH.md
BÀI THỬ:     cong_cu/thu_MATKHAU1.js chạy trên gốc → ĐỎ 20 đạt · 70 hỏng (bản cuối 21 · 70); sau vá → XANH 95 · 0.
             Bài cũ sửa (đỏ trên gốc, xanh sau vá): thu_KH1 157 · thu_KHAPI3 67 · thu_P3 102 · thu_HOPDONG_KH 110. Đột biến 42/42 BẮT, đối chứng xanh.
             npm test -- --day-du: PASS 141 · FAIL 0 · CẢNH BÁO 1.
ĐÃ RÀ K4:    grep "kyTokenKhach(" server → 4 chỗ ký (index.js xac-minh qua tokenXacMinh, gia-han; matKhau.js dangNhap, doiMatKhau) — đều mang pv;
             grep "mat_khau_bam =" server → 2 chỗ ghi (datMatKhau, xoaMatKhau) — đều tăng phien_so; grep "SELECT \* FROM pos_customers" → mọi đường trả ra
             qua boMat / hoSo / chọn trường / COT_BI_MAT / boCot; câu đếm pos_kh_lan_thu → chỉ giuLuotNhanMa, đã lọc loai.
CHƯA KIỂM:   Turso thật (ALTER … NOT NULL DEFAULT, giao dịch) — bài chạy trên file libsql cục bộ; thời gian trả lời thật qua mạng (bài chỉ đếm số lần so
             băm, chưa đo lệch do câu đọc khách); màn quầy trên điện thoại thật (window.confirm) — chủ quán thử tay 3 thao tác; App KH chưa có màn mật khẩu
             (KH-MK-1) nên luồng đầu-cuối App chưa thử; khôi phục sao lưu làm phien_so lùi (Phát hiện, chưa sửa); /cap-ma mọi nhân viên (Phát hiện).
             Số bước 038 có thể trùng KH-MUA-2 — chat ghép kiểm (Q3).
GIT:         a2745b2d MATKHAU-1: nghiem thu, thu tay, bai hoc, bao cao 7 muc; SO CA thu_MATKHAU1 95
             4eb05a33 MATKHAU-1: soat bao mat DAT (0 lo hong) + phat hien khoiPhuc/cap-ma
BÀI HỌC:     KHOÁ 2 (đề xuất) · NGUYÊN TẮC 2 (đề xuất) · BỎ 3 — chi tiết ở ## Bài học
```

## Cổng
`node tu_chay/cong.js chay . ce442e75^ HEAD viec/MATKHAU-1` tại HEAD a2745b2d, cây sạch:
```
· CẢNH BÁO A16: `cong_cu/thu_HOPDONG_KH.js` chạy trên gốc in 104 ca ≠ 110 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
· CẢNH BÁO A16: `cong_cu/thu_MATKHAU1.js` chạy trên gốc in 91 ca ≠ 95 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT
```
Giải thích hai cảnh báo (không phải lỗi bằng chứng): thu_MATKHAU1 trên gốc — mục [G] sập ngay ở bước gói file (chưa có XoaMatKhauApp.jsx) nên in 1 ca
thay vì 5 (91 = 95 − 4); thu_HOPDONG_KH trên gốc — hợp đồng gốc chưa có 2 cửa mới nên vòng gọi từng cửa ít ca hơn (104 = 110 − 6).

HEAD ĐÃ KIỂM: a2745b2d
