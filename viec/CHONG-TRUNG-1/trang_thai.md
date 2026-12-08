# CHONG-TRUNG-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (06.12.2026)
- Nhánh: viec/CHONG-TRUNG-1 · cây sạch · kho nông (shallow)
- HEAD 1614d9e · FETCH_HEAD 1614d9e → bằng nhau, không kéo
- git log --oneline -3:
  - 1614d9e PHIEU: CHONG-TRUNG-1 — sua ten tep gift-card.js trong Pham vi
  - 0fa2628 PHIEU: CHONG-TRUNG-1 — chat ban 47 (ma chong bam hai lan cho ghi tien o quay, chu quan dong y)
  - 23454f9 Merge pull request #166 from pos-tuquyduong/viec/BAO-MAT-POS-3

## Bước 2–3 — đọc + kế hoạch (06.12.2026)
- Đã đọc: phieu.md, CLAUDE.md, KHUON_LOI.md, code thật mọi đường ghi tiền (bảng A1 trong ke_hoach.md, kèm file:dòng).
- Đo hành vi bấm hai lần trên code gốc: `node viec/CHONG-TRUNG-1/do_A1.js` (kết quả chép vào bảng A1):
  - POST /wallets/topup tuần tự: 200 · 200 · +2 dòng · ví 20000 (đúng 10000); song song: 200 · 200 · +2 dòng
  - POST /wallets/adjust: 200 · 200 · +2 dòng · ví 10000 (đúng 5000)
  - POST /orders thẳng: 200 · 200 · +2 đơn
  - pay-debt đủ nợ: 200 · 400 DA_THU_ROI · +1; pay-debt một phần 10000: 200 · 200 · +2 · còn nợ 30000 (đúng 40000)
  - POST /damages đền 1 ly: 200 · 200 · +2 dòng · ví 40000 (đúng 20000)
  - cancel: 200 · 400 DON_KHONG_HUY_DUOC · +1 · refunds: 200 · 400 · +1 · approve: 200 · 400 YEU_CAU_DA_XU_LY · +1 · DELETE: 200 · 404 · +1
- Phiếu ghi **CHỜ DUYỆT KẾ HOẠCH** → dừng sau khi commit + push ke_hoach.md.

- Đo thêm (sau soát kế hoạch): gift-card/nhap 200 · 200 · +1 dòng (an toàn) · kết thúc gói 200 · 400 GOI_KHONG_DUNG_DUOC · doi-cach-tra 200 · 400 DA_LA_CACH_NAY.
- Agent phụ soát kế hoạch (4 câu): bắt 1 file ngoài Phạm vi bị sót (backup.js — thu_SAOLUU2 D2c), cách ngắn hơn (một hàm motLan), thiếu ca A1/A3,
  dẫn sai cổng #8 + sót hoanTayHetHang, #23 sai. Đã sửa hết trong ke_hoach.md (mục cuối).
- Kho nông (shallow) làm 3 bài đọc lịch sử git đỏ ở hook dừng (thu_BH2 G1 "bad revision", thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) → đã chạy
  `git fetch -q --unshallow origin viec/CHONG-TRUNG-1` (chỉ tải lịch sử, không đổi file).

## Câu hỏi
1. `server/routes/damages.js` (đền bù sự cố — đo được ghi hai lần, trừ điểm hai lần) ngoài Phạm vi. Đề xuất: thêm vào Phạm vi.
2. `server/routes/backup.js` ngoài Phạm vi — bảng mã mới `pos_chong_trung` phải có tên trong BACKUP_TABLES (thu_SAOLUU2 D2c). Đề xuất: thêm vào Phạm vi (1 dòng).
3. Để sau: thu nợ một phần + `POST /orders` thẳng (không màn nào gửi). Đề xuất: để sau.
(Chi tiết: ke_hoach.md mục "Câu hỏi".)

## Làm tiếp sau duyệt — bước 1 đối chiếu bản chụp (08.12.2026)
- Nhánh: viec/CHONG-TRUNG-1 · cây sạch · kho nông → đã `git fetch -q --unshallow` (chỉ tải lịch sử)
- HEAD 409597c · FETCH_HEAD 409597c → bằng nhau, không kéo
- git log --oneline -3:
  - 409597c PHIEU: CHONG-TRUNG-1 — chu quan duyet ke hoach (co · co · de sau), them damages.js + backup.js vao Pham vi
  - b7143b8 Merge remote-tracking branch 'origin/main' into viec/CHONG-TRUNG-1
  - f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
- Chủ quán duyệt: Câu 1 có (damages.js) · Câu 2 có (backup.js) · Câu 3 để sau. Khuôn A, bước nâng cấp 070.

## Bước 4–6 — bài thử, vá, kiểm (08.12.2026)
- Bài thử `cong_cu/thu_CHONGTRUNG1.js`: trên cây gốc 409597c8 → 14 đạt · 22 hỏng (thoát 1); sau vá → 40 đạt · 0 hỏng. Chi tiết `bang_chung_do.txt`.
- Hai lỗi bài thử tự bắt bằng đột biến (K3): ca Q1 coi `String(undefined)` là mã hợp mẫu (BV-QUAY-GAN-MA LẠC → sửa ca kiểm kiểu chuỗi);
  đột biến VS-LUU-LOI viết sai (trả về trước câu ghi mã → SỐNG) → viết lại đúng nghĩa "lưu mã cả khi lỗi".
- Bản sao đột biến phải chép cả `cong_cu/gia_lap/` (doiSoat.js nạp lười bat_bien.js) — đối chứng đỏ lần đầu.
- Sai lệch so với ke_hoach.md: (1) `NGUONG_FETCH` KHÔNG hạ — sau ghép main (HAN-CHO-1) Orders.jsx đã dùng `fetchCoHan`, không còn `fetch` trần;
  (2) thân lưu trong `pos_chong_trung` là BĂM sha256 (không SĐT / PIN) → không phải thêm bảng vào xoaTaiKhoan.js; (3) không sửa database.js.
- `npm test`: PASS 206 · FAIL 0 · CẢNH BÁO 1 (packages.js:196 "route GET có lệnh ghi" — có sẵn, không do việc này).

### Chỗ vá → đột biến (`python3 viec/CHONG-TRUNG-1/dot_bien.py`: ĐỐI CHỨNG XANH 40 đạt · 27 đột biến · BẮT 27 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá | Đột biến |
|---|---|
| wallets.js nạp gửi mã vào motLan | BV-TOPUP |
| wallets.js điều chỉnh gửi mã vào motLan | BV-ADJUST |
| damages.js đền bù gửi mã vào motLan | BV-DAMAGES |
| chongTrung.js tra mã câu đầu giao dịch | BV-TRA-TRONG-GD |
| chongTrung.js đụng khoá chính → đọc lại | BV-KHI-TRUNG |
| chongTrung.js so thân / người / đường | VS-KHONG-SO-THAN · VS-KHONG-SO-NGUOI · VS-KHONG-SO-DUONG |
| chongTrung.js không lưu mã khi lệnh lỗi | VS-LUU-LOI |
| chongTrung.js thân băm (không SĐT / PIN) | VS-THAN-THO |
| chongTrung.js dọn mã quá hạn | BV-DON-MA · VS-HAN-NGUONG · VS-HAN-SO |
| chongTrung.js mẫu mã {8,64} | VS-MAU-RONG · VS-MAU-DAI · VS-MAU-HEP · BV-MAU |
| 070 khoá chính `ma` | BV-070-KHOA-CHINH |
| api.js walletsApi qua ghiTien | BV-QUAY-GAN-MA |
| api.js giữ mã khi chưa biết đã ghi / bỏ khi xong hoặc 4xx | VS-QUAY-MA-MOI · VS-QUAY-GIU-SAU-THANH-CONG · VS-QUAY-GIU-SAU-400 · VS-QUAY-BO-KHI-MAT-MANG |
| api.js sessionStorage, bỏ PIN | VS-QUAY-LUU-PIN · VS-QUAY-CHI-BO-NHO |
| api.js không tự gửi lại | VS-QUAY-TU-GUI-LAI |
| Orders.jsx đền bù qua api.ghiTien | BV-QUAY-DEN |
