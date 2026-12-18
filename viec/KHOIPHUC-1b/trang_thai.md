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

## Đang ở
Phiên kế hoạch: bước 3 xong (`ke_hoach.md`), phiếu dặn CHỜ DUYỆT KẾ HOẠCH → commit, push, DỪNG. Chưa viết bài thử, chưa sửa code.

## Soát kế hoạch
Agent phụ chỉ đọc soát 4 câu (phạm vi · cách ngắn hơn · ca thiếu · đường song song) — 6 điểm, máy kiểm lại từng điểm trên code rồi sửa `ke_hoach.md`
(mục 10): hướng dẫn 5 bước viết trong `viec/KHOIPHUC-1b/`; KHÔNG sửa bài diễn tập cũ (dòng 118 đòi "0 cần xem" — trái nghiệm thu 4) → bài diễn tập mới;
Q3 hỏi rõ là việc ngoài chữ phiếu và bỏ phần mã nhân viên (trang nhân viên không bao giờ khôi phục — `backup.js:329-331`, câu cũ của kế hoạch sai); gọn
hơn: chỉ đưa danh sách phép thêm về một chỗ; ghi đủ nơi ký token; sửa số dòng SO / KET / SAN và 5 chỗ `Promise.all`.

## Câu hỏi
Xem `ke_hoach.md` mục 8 (Q1–Q3) — mỗi câu có đề xuất, chủ quán chỉ cần xác nhận hoặc chọn phương án khác.

## Phát hiện
- **Bảo mật (rộng hơn phiếu):** sau khôi phục sổ tiền vào máy mới, mã khách kế tiếp bị cấp lại (`pos_customers.id` AUTOINCREMENT — máy B tiếp sau mã lớn
  nhất của TỆP); token App cũ của khách tạo SAU giờ sao lưu trỏ sang người mới (Render giữ khoá ký khi chỉ thay Turso). Đưa vào Q3 (ke_hoach.md mục 2b).
- **Bảo mật (ngoài phiếu, không do khôi phục):** thay Turso bằng kho mới mà giữ khoá ký token thì vé quầy cũ (`server/routes/auth.js:20`, mang mã nhân viên +
  `pv`) và vé `/api/nd` cũ (`server/nd/xacThuc.js:32`, `{ nd: id }`, dòng 53-54 chỉ kiểm `is_active`, KHÔNG kiểm `pv`) trỏ sang nhân viên trùng mã trên kho mới.
  Hướng dẫn khôi phục dặn đổi khoá ký; muốn khoá bằng máy thì cần việc riêng (vé nd kiểm `pv`).
- Lần khách tự xoá tài khoản chỉ ghi ở `pos_xoa_tai_khoan` (Turso) — không có bản ở đâu khác (App KH, thông báo, Drive). Muốn khôi phục biết được lần xoá sau giờ
  sao lưu thì phải có nơi thứ hai giữ (vd App KH lưu danh sách mã khách đã xoá) — việc của chat App KH, ngoài phạm vi.
- Dòng CK ĐỎ (tiền về lệch số) không có đường gỡ trên máy — ĐỎ mãi ở kỳ của nó (Q2).
- `pos_hoan_tien` xuất bỏ cột `anh` nhưng giữ `anh_kieu` / `anh_nguoi` / `anh_luc` → sau khôi phục khoản hoàn có "người gắn ảnh / lúc gắn" mà không có ảnh
  (`co_anh` false, gắn lại được). Không sai tiền; chỉ ghi nhận.
