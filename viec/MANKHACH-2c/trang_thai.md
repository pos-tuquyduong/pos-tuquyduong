# MANKHACH-2c — Trạng thái

## Đối chiếu bản chụp (bước 1)

- Nhánh: `viec/MANKHACH-2c`; cây sạch.
- `git rev-parse --short HEAD FETCH_HEAD`: `aac6ae7` · `aac6ae7` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  aac6ae7 PHIEU: MANKHACH-2c — khách nhập PIN trên màn khách (chờ duyệt kế hoạch)
  257240e Merge pull request #251 from pos-tuquyduong/viec/DIEM-HESO-2
  2d62552 GOP-DIEM-HESO-2: trạng thái sau ghép main + HEAD ĐÃ KIỂM
  ```

## Tiến độ

- Bước 2 (đọc) xong · bước 3 kế hoạch `ke_hoach.md` xong · soát kế hoạch bằng agent độc lập (mục dưới).
- Soát kế hoạch (agent độc lập chỉ đọc): không ngoài Phạm vi (trừ `thu_mankhach.js` đã xin), không phạm Cấm. 1 lỗi NẶNG đã kiểm lại trong code
  và sửa trong kế hoạch: sai PIN 2 lần liên tiếp → `key` của `ManPin` không đổi (`BanHangMoi.jsx:428`, `:698`) → kẹt; thêm đếm lần `lan`. 9 điểm nhẹ đã
  đưa vào — `ke_hoach.md` mục 8.
- Phiếu ghi **CHỜ DUYỆT KẾ HOẠCH** → commit, push, **DỪNG** ở đây. Chưa viết bài thử, chưa sửa code.

## Câu hỏi

Sáu câu chờ chủ quán xác nhận — chi tiết + đề xuất ở `ke_hoach.md` mục 4 (Q1–Q5) và mục 8 (Q6):
- **Q1** bàn phím màn khách cố định (đề xuất) hay xáo trộn.
- **Q2** khách CHƯA có PIN (đặt lần đầu): giữ ở máy quầy (đề xuất).
- **Q3** bước PIN tài khoản mẹ: "Mời nhập PIN tài khoản mẹ", không tên (đề xuất).
- **Q4** gửi PIN bằng nút "Xác nhận" khi đủ 4 số (đề xuất), không tự gửi.
- **Q5** đổi quà ở màn Khách hàng (`DoiQua.jsx`, cũng xoay máy quầy): để sau (đề xuất).
- **Q6** (rủi ro 5, mục 8): nhân viên có tài khoản + biết mã quầy của quầy khác có thể thay lượt PIN đang mở của quầy đó. Đề xuất: chấp nhận ở
  kế hoạch (cần tài khoản nhân viên; nhân viên đứng quầy hôm nay vốn thấy PIN khi xoay máy), đưa vào soát bảo mật; soát coi là lỗi thật thì chặn.

Xin sửa phiếu: thêm `ban_mau_pos/thu/thu_mankhach.js` vào `## Phạm vi` (NT5 — phép bản mẫu cho khung Màn khách nằm ở file này; 2b đã sửa đúng file này).

## Phát hiện

- `ban_mau_pos/DAC_TA_BAN_HANG_2410.md:36` (mục 12) ghi "nhân viên xoay máy" cho PIN khách — sẽ cũ một phần sau việc này; ngoài Phạm vi, không sửa.
