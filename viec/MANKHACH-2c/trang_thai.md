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

## Đối chiếu bản chụp — phiên làm tiếp (sau duyệt kế hoạch)

- Nhánh `viec/MANKHACH-2c`; cây sạch. `git rev-parse --short HEAD FETCH_HEAD`: `76fa57f` · `611bee1` → HEAD là tổ tiên → `git pull --ff-only`.
- `git log --oneline -3` sau kéo:
  ```
  611bee1 PHIEU: MANKHACH-2c — thêm ban_mau_pos/thu/thu_mankhach.js vào Phạm vi
  76fa57f PHIEU: MANKHACH-2c — chat duyệt kế hoạch
  4006830 MANKHACH-2c: trạng thái — đối chiếu bản chụp, soát kế hoạch, 6 câu hỏi chờ duyệt
  ```
- Máy chứa khởi động lại giữa phiên (lúc chạy `npm test`) — cây giữ nguyên, chạy lại bộ kiểm.

## Tiến độ

- Bước 2 (đọc) xong · bước 3 kế hoạch `ke_hoach.md` xong · soát kế hoạch bằng agent độc lập (mục dưới).
- Soát kế hoạch (agent độc lập chỉ đọc): không ngoài Phạm vi (trừ `thu_mankhach.js` đã xin), không phạm Cấm. 1 lỗi NẶNG đã kiểm lại trong code
  và sửa trong kế hoạch: sai PIN 2 lần liên tiếp → `key` của `ManPin` không đổi (`BanHangMoi.jsx:428`, `:698`) → kẹt; thêm đếm lần `lan`. 9 điểm nhẹ đã
  đưa vào — `ke_hoach.md` mục 8.
- Phiếu ghi **CHỜ DUYỆT KẾ HOẠCH** → commit, push, **DỪNG** ở đây. Chưa viết bài thử, chưa sửa code.
- Phiên làm tiếp (sau duyệt): bài thử `cong_cu/thu_MANKHACH2c.js` viết trước, commit `d24b1fe` + `d156b21` (B7c), ĐỎ trên gốc `611bee1`
  (13 đạt · 57 hỏng) → code → XANH 69 đạt · 0 hỏng. `thu_QUET2b.js` N2 (danh sách hàm trả của `useQuayManKhach`) sửa thường: đỏ trên gốc (40 · 1),
  xanh 41 · 0. Bản mẫu `thu_mankhach.js` +11 ca (13 → 24): đỏ trên gốc (18 · 6), xanh 24 · 0; `bash ban_mau_pos/chay_thu.sh` 421 → 432 đạt · 0 hỏng.
  Bằng chứng: `bang_chung_do.txt`.
- Đột biến `dot_bien.py`: 61 · BẮT 61 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng ba bài xanh). Vòng đầu 58/61: `BV-TAY-KHONG-DONG` SỐNG → dòng `dong()`
  thừa ở nhánh `tay` của `choPinManKhach` (hàm dừng đã đóng lượt) — bỏ dòng, bỏ đột biến; `VS-LUU-MAY` làm sập bài (localStorage trong node) → viết lại
  đột biến dạng chữ; `BV-BM-DAT-LAI` SỐNG → ca bản mẫu "đặt lại quầy" siết (bán đơn mới sau đặt lại), thêm ca "In xong" + `BV-BM-IN-KHONG-XOA`.
- `npm test`: 3 hỏng lúc đầu đều do kho NÔNG (`fatal: bad revision 'cbbb809..HEAD'` — thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1 tra lịch sử git) →
  `git fetch --unshallow` → ba bài chạy riêng xanh (100 · 40 · 90). 2 cảnh báo có sẵn (packages.js:201 GET-ghi, chú thích số dòng 6 > 5) — không thuộc việc này.

## Chỗ vá → đột biến

| Chỗ vá | Đột biến (bài · ca bắt) |
|---|---|
| `pinManKhach.trangThaiPin` không trả PIN / luot | VS-PIN-RA-TRANG-THAI (B8) |
| `layPin` một lần, đúng luot, đúng tài khoản | VS-LAY-HAI-LAN (B2) · VS-KHONG-KIEM-LUOT (B5) · VS-KHONG-KIEM-NGUOI (G6) · VS-QUAY-SAI-NGUOI (B1) |
| `dongPin` đúng luot + tài khoản | VS-DONG-KHONG-KIEM-LUOT (G9) · VS-DONG-KHONG-KIEM-NGUOI (G6b) |
| `ghiPin` quầy từ khoá màn, đúng ma_luot, ghi một lần, huỷ chỉ khi chưa gửi | VS-QUAY-TU-MA-LUOT (B4) · VS-KHONG-KIEM-MA-LUOT (G7) · VS-GHI-DE (B13) · VS-HUY-SAU-PIN (G3) |
| `ghiPin` không trả PIN, kiểm dạng, nhịp chạm, không log | VS-TRA-PIN-CHO-MAN (B1a) · VS-KHONG-KIEM-DANG (B12) · BV-KHONG-NHIP-CHAM (B14) · VS-LOG-PIN (B8c) |
| PIN xoá sau 60 s · lượt chết sau 10 s · huỷ về quầy | BV-KHONG-HEN-GIO-XOA (B3a) · VS-R-SONG-MAI (F3) · VS-HUY-KHONG-VE (C4b) |
| `moPin` chỉ quầy có thật, bước hợp lệ, cờ lai | BV-QUAY-KHONG-CHO (B7c) · VS-BUOC-LA (B7b) · VS-LAI-MAT (G1d) |
| routes: no-store · khoá màn · JWT | BV-KHONG-NO-STORE (B1) · BV-KHONG-KHOA-MAN (B6) · BV-QUAY-KHONG-JWT (B7) |
| `manKhach.trangThai` thứ tự QR → PIN → Cảm ơn | BV-PIN-TRANG-THAI (A1c) · VS-CAM-ON-THANG (F1) · VS-R-CHE-QR (G5) |
| `tinh.js` xetLayPin / hoiPinMoi / choPinManKhach | VS-HUY-KHI-GUI (G4) · VS-MAT-MANG-CHO (A4) · VS-LAN-KHONG-TANG (G1) · BV-NHAN-KHONG-MO-LAI (G8) · VS-NHAN-MO-LAI-KHI-GUI (A6b) · BV-DUNG-KHONG-DONG (A5) · VS-HUY-THANH-TAY (C4) |
| `ManPin` chờ màn khách, đặt PIN ở quầy | BV-MANPIN-KHONG-CHO (A2) · VS-DAT-O-MAN-KHACH (A3b) |
| `BanHangMoi` key có lan · lai từ cờ sai · manKhach khi ghép | BV-KEY-KHONG-LAN (G1b) · VS-LAI-SUY-TU-LOI (G2) · VS-MAN-KHACH-KHI-KHONG-GHEP (F2b) |
| `api.js` PIN trong thân POST · `MaGhep` trả hàm PIN | VS-PIN-TRONG-DUONG (B8b) · BV-MAGHEP-TRA-PIN (thu_QUET2b N2) |
| `BanPhimPin` / `ManThu` màn khách | BV-KHONG-BAN-PHIM (C1) · VS-PHIM-XAO (C1) · VS-TU-GUI (C3) · VS-HIEN-SO-GO (C2) · VS-NHAN-ME (F2) · BV-LAI-KHONG-HIEN (G1c) · VS-DA-GUI-VAN-PHIM (C5) · VS-HUY-SAI-THAN (C2b) · VS-LUU-MAY (C8) · VS-TONG-0 (C7) |
| bản mẫu khung Màn khách | VS-BM-PHIM-XAO · VS-BM-TU-GUI · VS-BM-HIEN-SO · VS-BM-GUI-VAN-PHIM · BV-BM-HUY · BV-BM-TAY · BV-BM-DAT-LAI · VS-BM-ME-TEN · BV-BM-IN-KHONG-XOA · BV-BM-DONG-QUAY |

## Câu hỏi

Đã trả lời (chat duyệt kế hoạch, commit `76fa57f`): Q1 phím cố định · Q2 đặt PIN lần đầu ở quầy · Q3 "Mời nhập PIN tài khoản mẹ", không tên ·
Q4 nút "Xác nhận" khi đủ 4 số · Q5 đổi quà để sau (ghi Phát hiện). Q6 không có câu riêng — theo kế hoạch đã duyệt: đưa vào soát bảo mật.
Phạm vi đã thêm `ban_mau_pos/thu/thu_mankhach.js` (`611bee1`). Không còn câu hỏi mở.

<details><summary>Câu hỏi gốc (đã trả lời)</summary>

Sáu câu chờ chủ quán xác nhận — chi tiết + đề xuất ở `ke_hoach.md` mục 4 (Q1–Q5) và mục 8 (Q6):
- **Q1** bàn phím màn khách cố định (đề xuất) hay xáo trộn.
- **Q2** khách CHƯA có PIN (đặt lần đầu): giữ ở máy quầy (đề xuất).
- **Q3** bước PIN tài khoản mẹ: "Mời nhập PIN tài khoản mẹ", không tên (đề xuất).
- **Q4** gửi PIN bằng nút "Xác nhận" khi đủ 4 số (đề xuất), không tự gửi.
- **Q5** đổi quà ở màn Khách hàng (`DoiQua.jsx`, cũng xoay máy quầy): để sau (đề xuất).
- **Q6** (rủi ro 5, mục 8): nhân viên có tài khoản + biết mã quầy của quầy khác có thể thay lượt PIN đang mở của quầy đó. Đề xuất: chấp nhận ở
  kế hoạch (cần tài khoản nhân viên; nhân viên đứng quầy hôm nay vốn thấy PIN khi xoay máy), đưa vào soát bảo mật; soát coi là lỗi thật thì chặn.

Xin sửa phiếu: thêm `ban_mau_pos/thu/thu_mankhach.js` vào `## Phạm vi` (NT5 — phép bản mẫu cho khung Màn khách nằm ở file này; 2b đã sửa đúng file này).

</details>

## Phát hiện

- `ban_mau_pos/DAC_TA_BAN_HANG_2410.md:36` (mục 12) ghi "nhân viên xoay máy" cho PIN khách — sẽ cũ một phần sau việc này; ngoài Phạm vi, không sửa.
- (Q5, chủ quán chốt để sau) Đổi quà ở màn Khách hàng (`client/src/components/DoiQua.jsx`) vẫn dùng `ManPin` KHÔNG truyền `manKhach` → vẫn xoay máy
  quầy như hôm nay. Muốn khách gõ trên màn khách ở đó thì mở việc sau (truyền `manKhach` + `buoc`).
- `CLAUDE.md` §3 / §9 còn ghi "186 phép" cho bản mẫu — thực tế 432 sau việc này (421 trước); `DAC_TA.md` mục 7 đã ghi đúng. Ngoài Phạm vi.
