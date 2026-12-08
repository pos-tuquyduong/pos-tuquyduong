# THONG-BAO-POS-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/THONG-BAO-POS-1 · cây sạch
- HEAD 65f5790 · FETCH_HEAD 65f5790 (bằng nhau — không kéo)
- git log --oneline -3:
  - 65f5790 PHIEU: THONG-BAO-POS-1 — thông báo đẩy về điện thoại chủ quán / nhân viên (kế hoạch ngắn rồi làm)
  - 8a1b696 Merge pull request #200 from pos-tuquyduong/viec/NHU-CAU-BANG-1
  - 0f5362e PHIEU: NHU-CAU-BANG-1 — chat bàn 49 ghép main 65ad9eaf, HEAD ĐÃ KIỂM e50e1ed5

## Câu hỏi
1. **Xin thêm `server/routes/backup.js` vào `## Phạm vi`** (2 dòng, không đổi hành vi bảng cũ). Phiếu đòi bảng MỚI (P1) ở bước nâng cấp
   `server/nang_cap/076_thong_bao_nv.js`; luật sao lưu của kho bắt MỌI bảng của `nang_cap/` phải có trong `BACKUP_TABLES` — phép
   `cong_cu/thu_SAOLUU2.js` D2c (dòng 87–111, chạy trong `npm test`) đỏ nếu thiếu. `backup.js` không nằm trong Phạm vi nên máy KHÔNG sửa.
   Hai dòng cần thêm (cùng khuôn `tb_thiet_bi` của THONG-BAO-1, `backup.js:187` và `:223`):
   - trong `BACKUP_TABLES`: `{ name: 'nv_tb_may', label: 'POS - Máy nhân viên nhận thông báo', key: 'id', boCot: ['dia_chi', 'p256dh', 'auth'] },`
     và `{ name: 'nv_tb_da_gui', label: 'POS - Tin đã báo nhân viên', key: 'su_kien' },`
   - trong danh sách KHÔNG khôi phục (cạnh `'tb_thiet_bi', 'tb_da_gui',`): `'nv_tb_may', 'nv_tb_da_gui',` (tệp không mang khoá máy → khôi phục là máy vô dụng;
     khôi phục tin đã báo làm lệch khoá chống trùng).
   Đề xuất: chủ quán thêm `- server/routes/backup.js` vào Phạm vi phiếu; máy chạy `/lam-viec THONG-BAO-POS-1 tiep` thêm đúng hai dòng này + ca thử.
   Mọi phần khác của phiếu máy đã làm trong phiên này (xem dưới); lúc dừng `npm test` chỉ đỏ ở D2c của thu_SAOLUU2.
