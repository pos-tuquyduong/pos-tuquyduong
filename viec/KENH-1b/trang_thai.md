# KENH-1b — trạng thái

## Bước 1 — đối chiếu bản chụp (16.12.2026)
- Nhánh: `viec/KENH-1b`, cây sạch.
- `git fetch origin viec/KENH-1b` → HEAD `e87108b` · FETCH_HEAD `e87108b` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  e87108b PHIEU: KENH-1b — thêm mục sửa trước: I6/I21 đơn sàn, ô giá 28.000, tem số nội bộ, in 2 tờ, nhãn Sàn
  2c1f2df PHIEU: KENH-1b — báo cáo từng sàn + đối soát tiền sàn chuyển theo tuần
  2ed8ddb Merge pull request #235 from pos-tuquyduong/viec/ANH-O-2
  ```

## Bước 1 (làm tiếp — 17.12.2026)
- Nhánh `viec/KENH-1b`, cây sạch. Hook mở phiên đã kéo `cc73fba → 39a51ac` (chat ghép origin/main: KENH-1a #236 + BH-3 #237).
- `git fetch origin viec/KENH-1b` → HEAD `39a51ac` · FETCH_HEAD `39a51ac` (bằng nhau).
- `git log --oneline -3`:
  ```
  39a51ac GOP-KENH-1b: ghép origin/main (KENH-1a #236, BH-3 #237) cho máy làm tiếp
  06653ca Merge pull request #237 from pos-tuquyduong/viec/BH-3
  cc73fba KENH-1b: câu hỏi — nhánh chưa có code KENH-1a (#236), máy không ghép được main
  ```

## Bước 2–3 — đọc + kế hoạch (17.12.2026)
- Đã đọc: phiếu, `viec/KENH-1/ke_hoach.md` mục 2–3, 9; `viec/KENH-1/trang_thai.md` (soát vòng 1–3, vòng sửa 4, Q12, Phát hiện); code `server/kenh/*`,
  `server/utils/doiSoat.js`, `cong_cu/gia_lap/bat_bien.js`, `server/nang_cap/089_ban_kenh.js`, `server/routes/reports.js`, `backup.js`, `client/src/pages/BanHang/{kenh.js,GioKenh.jsx,ManKetThuc.jsx}`,
  `client/src/utils/{hoaDon.js,inPhieu.js,soLuong.js}`, `components/InvoicePreview.jsx`, `pages/TramIn/VeTrang.jsx`, `Reports.jsx`, `thu_gia_lap.js`, `thu_DOISOAT1.js`, `tu_chay/cau_hinh.json`.
- Chạy: `python3 viec/KENH-1/dot_bien.py VS-DOI-SOAT-SAN-AN-THE VS-DOI-SOAT-SAN-LUON-HIEN VS-SO-SACH-SAN-AN VS-SO-SACH-SAN-SAI-SO` → đối chứng XANH 97 · 0, BẮT 4 · SỐNG 0
  (mục K26d / K26e của phiếu đã xong ở 1a).
- Soát kế hoạch (agent phụ chỉ đọc, 17.12): 5 PHẢI SỬA + 5 NÊN SỬA — đã sửa vào `ke_hoach.md` (mục 12). Ba số dòng agent cho là lệch đã kiểm lại: kế hoạch đúng
  (`doiSoat.js:21`, H2 `thu_DOISOAT1.js:736`, `motLan` `kenh/duong.js:164`) — chỉ sửa `:20` → `:21`.
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.

## Bước 1 (làm tiếp — 17.12.2026, sau duyệt)
- Hook mở phiên kéo `7d4a775 → 55278a2`. `git fetch origin viec/KENH-1b` → HEAD `55278a2` · FETCH_HEAD `55278a2`.
- `git log --oneline -3`:
  ```
  55278a2 GOP-KENH-1b: ghép origin/main (#238)
  1373ac0 PHIEU: KENH-1b — chat duyệt kế hoạch (Q1 thêm 9 file Phạm vi, Q2–Q7 theo đề xuất)
  f90905e Merge pull request #238 from pos-tuquyduong/viec/KHO-2c
  ```
- Kế hoạch đã duyệt (phiếu mục "Chat POS bàn 51 duyệt kế hoạch 7d4a7759"). Làm tới hết, push, không gộp.

## Câu hỏi
- (đã trả lời 17.12 — chat ghép main vào nhánh, commit 39a51ac) nhánh chưa có code KENH-1a.
- **Q1–Q7 ở `ke_hoach.md` mục 9** (mỗi câu có đề xuất). **Q1 cần trước khi làm**: thêm 9 file vào `## Phạm vi` (2 file luật ghi đúng tên: `cong_cu/gia_lap/bat_bien.js`,
  `cong_cu/thu_gia_lap.js`; 4 file giao diện ngoài Phạm vi; 3 file bản mẫu). Không có Q1 thì I6/I21, ô giá, tem, 2 tờ đều không làm được.
