# LAM-LAI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/LAM-LAI-1`; cây sạch (không dòng sửa dở).
- `git fetch origin viec/LAM-LAI-1`: HEAD `388d0ca` · FETCH_HEAD `388d0ca` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  388d0ca GOP-LAM-LAI-1: ghép origin/main (#238 KHO-2c)
  f90905e Merge pull request #238 from pos-tuquyduong/viec/KHO-2c
  5a5f169 PHIEU: LAM-LAI-1 — nút Làm lại + hao hụt kho ở Đối soát
  ```
- Có commit `PHIEU: LAM-LAI-1` (`5a5f169`).
- Sổ việc: `python3 dong_tien_do.py` không có mã LAM-LAI-1 / HAO-HUT-DS-1 (`grep -c` trong `TIEN_DO_POS.json` = 0) — phiếu do chat soạn 17.12,
  sổ do chủ quán ghi sau; không chặn việc.

## Tiến độ
- Bước 2 (đọc) + bước 3 (kế hoạch `ke_hoach.md`) xong. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → dừng sau push, chưa viết bài thử / code.

- Agent phụ (chỉ đọc) soát kế hoạch theo 4 câu: không ra ngoài Phạm vi; 3 chỗ rút ngắn (gọi thẳng `truKhoDon` có tuỳ chọn · bỏ cột `ma_gui`, dùng
  `motLan` bắt buộc mã · bỏ tính giá ở màn); 10 ca nghiệm thu thiếu; 7 đường song song sót (cổng duyệt `duocDuyetLoai`/`chot`, chuông `tomTat`, hết hạn
  `ghiHetHan`/`tuChoi`, `themDonApp`, `inLaiLenh` số lần in, "đồ đã pha bỏ đi", xoá đơn); 1 khẳng định sai (nhãn ở `SU_CO` thay vì `TEN_SU_CO`) và 1 lộ giá
  vốn cho nhân viên (`duLieu.js` 17). Đã kiểm từng điểm trong code và sửa hết vào `ke_hoach.md`.

## Câu hỏi
Năm câu Q1–Q5 ở `ke_hoach.md` §8, mỗi câu có đề xuất (màn Pha chế không có đơn · đơn nào được làm lại · chọn người duyệt khi HOAN-TIEN-2 chưa có code ·
thiếu nguyên liệu khi làm lại · ngân sách ~1.150 dòng so với ~700).

## Phát hiện
- Phạm vi ghi `client/src/pages/Don/**` — thư mục không có; màn Đơn thật là `client/src/pages/Orders.jsx` (trong Phạm vi) + `pages/Orders/**` (ngoài, kế hoạch không cần).
- Màn Trạm in (`client/src/pages/TramIn/index.jsx` 88, ngoài Phạm vi) sẽ hiện lệnh làm lại là "Pha chế" / "Tem", không có nhãn "Làm lại".
