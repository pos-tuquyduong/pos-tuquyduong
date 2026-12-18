# MANKHACH-2b — trạng thái

## Bước 1 — đối chiếu bản chụp (18.12.2026)
- Nhánh: `viec/MANKHACH-2b` · cây sạch · HEAD `6f4e7ff` = FETCH_HEAD `6f4e7ff` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  6f4e7ff PHIEU: MANKHACH-2b — màn khách khi thu tiền (chờ duyệt kế hoạch)
  d37c83d Merge pull request #245 from pos-tuquyduong/viec/LAM-TRON-1b
  4ce2343 PHIEU: LAM-TRON-1b — chat ghi đúng tên kich_ban.js + thu_P20.js vào Phạm vi (S7)
  ```
- Sổ việc (`python3 dong_tien_do.py`): `[ ] MANKHACH-2b` còn mở.

## Bước 2–3 — đọc code, lập kế hoạch
- Đã đọc: phiếu, `server/utils/manKhach.js`, `server/routes/man-khach.js`, `server/utils/giuCho.js`, `server/utils/lamTron.js`,
  `client/src/pages/ManKhach/*` (index, ManChay, ManThu, ManChonVoucher, MaGhep, luu), `client/src/pages/BanHang/ThuTien.jsx`, `ManPin.jsx`,
  `ManQr.jsx`, `ManKetThuc.jsx`, phần thu tiền của `BanHangMoi.jsx`, `tinh.js` (làm tròn, thanBaoGio), `server/routes/hoaDon.js` (dungMaNhanDiem),
  `server/utils/maBill.js`, `thiet_ke/demo_man_khach.html`, `ban_mau_pos/` (khung thu tiền + LAM-TRON-1), `QUYET_DINH_CHU_QUAN.md` đợt 31.10, 01–02.11, 16–17.12.
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG ở đây.

## Câu hỏi
Năm câu chờ chủ quán quyết — chi tiết + đề xuất ở `ke_hoach.md` mục 4 (Q1–Q5). Tóm tắt:
- **Q1** "Bấm Thanh toán" ở quầy thật là lúc nào (quầy thật không có nút Thanh toán riêng; tiền mặt là mặc định).
- **Q2** PIN trên màn khách CHƯA có (PIN đang nhập trên máy quầy) — làm trong 2b hay tách việc riêng.
- **Q3** Trừ tài khoản một phần: số trừ = số dư khách (lộ gián tiếp) — giữ như QR đang hiện, hay che.
- **Q4** Bản mẫu `ban_mau_pos/` chưa có màn khách — thêm khung màn khách vào bản vẽ đã chốt (phiếu cho phép, xin xác nhận lại).
- **Q5** Số trừ tài khoản hiện trước PIN (tiền mặt + trừ một phần) hay chỉ sau PIN.

## Soát kế hoạch (agent độc lập, 18.12)
- Bắt: bài cũ `thu_QUET2b.js` N2 sẽ đỏ (sửa danh sách trắng), phiên tiền mặt là biến cục bộ `chayPhien` (báo ở đó, không ở effect),
  "Cảm ơn" trả đủ tài khoản hiện 0đ, `ThuTien` dựng lại theo key làm `dua` về 0, số trừ hiện trước PIN (→ Q5), tách `chiaTaiKhoan` nên là hàm thuần,
  sai tên trường `het_han` → `het_han_luc`. Đã đưa hết vào `ke_hoach.md` mục 2, 6.
