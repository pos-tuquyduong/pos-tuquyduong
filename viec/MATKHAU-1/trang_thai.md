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
