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

## Đối chiếu bản chụp — lượt làm tiếp (`/lam-viec LAM-LAI-1 tiep`)
- Nhánh `viec/LAM-LAI-1`, cây sạch. `git fetch`: HEAD `bee9fd2` · FETCH_HEAD `bee9fd2` — bằng nhau (máy mở đúng bản mới).
- `git log --oneline -3`:
  ```
  bee9fd2 GOP-LAM-LAI-1: ghép origin/main (#239, #240) cho máy làm tiếp
  033ec28 PHIEU: LAM-LAI-1 — chat duyệt kế hoạch (Q1–Q5 theo đề xuất, nút ở màn Đơn, Phạm vi + TramIn + 3 file bản mẫu, bước nâng cấp 091)
  7307c0f Merge pull request #240 from pos-tuquyduong/viec/MANKHACH-2a
  ```
- Chat đã duyệt kế hoạch (`033ec28`, phiếu mục duyệt): Q1 nút chỉ ở màn 📦 Đơn · Q2 mọi đơn chưa huỷ / hoàn (kể cả bill chưa thu; App sau "Nhận") ·
  Q3 cột `pos_yeu_cau.nguoi_duyet_chon`, một hàm chung trong `server/viec/` · Q4 thiếu nguyên liệu chặn như bán · Q5 một phiếu. Chọn A ở §2.1, §2.4, §3.
  Phạm vi thêm `client/src/pages/TramIn/index.jsx` (nhãn "Làm lại") + bản mẫu.

## Tiến độ
- Lượt làm tiếp: bản mẫu trước (CLAUDE.md §9) — `ban_mau_pos/thu/thu_lamlai.js` 25 phép, ĐỎ trên bản mẫu gốc (3 đạt · 22 hỏng — 3 ca "phải KHÔNG"),
  sửa `ban_mau_pos.html` → `bash ban_mau_pos/chay_thu.sh` TỔNG **351 đạt · 0 hỏng** (326 + 25); `DAC_TA.md` thêm dòng bảng §1, mục hành vi §4, số §7.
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
