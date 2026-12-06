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
