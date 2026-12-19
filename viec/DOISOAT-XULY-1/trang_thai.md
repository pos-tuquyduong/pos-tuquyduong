# DOISOAT-XULY-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (18.12.2026)
- Nhánh: `viec/DOISOAT-XULY-1`; cây sạch; kho nông (`is-shallow-repository` = true).
- HEAD `edd008e` · FETCH_HEAD `edd008e` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  edd008e PHIEU: DOISOAT-XULY-1 — nút Đã xử lý cho tiền về không tạo được đơn + P25 + tách ô điểm trừ (chờ duyệt kế hoạch)
  257240e Merge pull request #251 from pos-tuquyduong/viec/DIEM-HESO-2
  2d62552 GOP-DIEM-HESO-2: trạng thái sau ghép main + HEAD ĐÃ KIỂM
  ```
- Commit `PHIEU: DOISOAT-XULY-1` có trong lịch sử (`edd008e`).

## Bước 2–3
- Đã đọc: phiếu, CLAUDE.md, KHUON_LOI.md, LUAT_XAY_APP.md, QUYET_DINH_CHU_QUAN.md (tìm theo từ khoá), code vùng sửa (xem `ke_hoach.md` mục 1).
- Người gác chặn 2 lệnh đọc sổ việc (B-MANOI: `python3 -c` nhắc tới `TIEN_DO_POS.json`; B-PHANTICH: `;` sau `python3 dong_tien_do.py`) → đọc lại bằng `grep` + `sed`.
- Kế hoạch: `ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.

## Làm tiếp (19.12.2026, `/lam-viec DOISOAT-XULY-1 tiep`)
- Hook mở phiên kéo f18dbc5 → 347e83a. HEAD `347e83a` · FETCH_HEAD `347e83a` — bằng nhau.
- `git log --oneline -3`:
  ```
  347e83a PHIEU: DOISOAT-XULY-1 — chat duyệt kế hoạch
  f18dbc5 DOISOAT-XULY-1: kế hoạch chờ duyệt (nút Đã xử lý tiền về, tách điểm trừ, P25) + trạng thái bước 1
  edd008e PHIEU: DOISOAT-XULY-1 — nút Đã xử lý cho tiền về không tạo được đơn + P25 + tách ô điểm trừ (chờ duyệt kế hoạch)
  ```
- Phiếu mục "Chat duyệt kế hoạch f18dbc5e": Q1–Q5 ĐỒNG Ý; dòng đã xử lý không tính ĐỎ ở mọi nơi qua CÙNG một vị từ (xepDong).

## Bước 4 — bài thử trước
- `cong_cu/thu_DOISOATXULY1.js` (commit 337d446) trên code CHƯA vá: **4 đạt · 43 hỏng** — `bang_chung_do.txt`. 4 ca xanh trên gốc là ca K5 / "không đổi"
  (A3, E1b, A9, D3). Lượt cổng A11 (`dot_bien.py --cay-goc 347e83a`) đỏ cùng các ca.
- Người gác chặn lệnh lưu kết quả bằng `> file; head` (B-PHANTICH) → chạy bài đứng một mình, ghi `bang_chung_do.txt` bằng công cụ Write.

## Bước 5 — sửa code (đúng phương án A của kế hoạch đã duyệt)
- `server/nang_cap/100_tien_ve_xu_ly.js` (mới): bảng `pos_tien_ve_xu_ly` + chỉ mục (su_kien_id, id).
- `server/utils/tienVeDaXuLy.js` (mới): `CACH_XU_LY` (4 cách, MỘT chỗ), `kiemXuLy`, `ghiXuLy` (PIN sau kiểm dữ liệu; INSERT … SELECT có điều kiện
  loại báo + trạng thái mới nhất — chặn đua, `changes` = 0 → 404 / 409), `phienDaXuLy` (Q3).
- `server/routes/reports.js`: `POST /doi-soat/xu-ly` (authenticate + `checkPermission('adjust_balance')`) → 201.
- `server/utils/doiSoat.js`: câu `ds` của `phepTienVe` LEFT JOIN dòng mới nhất (không thêm câu — H2); mọi dòng báo có `su_kien`; `xu_ly` khi mới nhất
  là xu_ly (bỏ `xac_nhan_tay`); mở lại → nối "mở lại bởi … lúc …: …"; `xepDong(…, daXuLy)` → nhóm `da_xu_ly` (MỘT vị từ — chủ quán chốt);
  `kq.da_xu_ly`, `so_luong.da_xu_ly`, `kq.cach_xu_ly`; điểm: `tru_doi_qua` (redeem) cùng câu, `tru_huy = tru − tru_doi_qua`; sửa chú thích :3 và D2.
- `server/routes/thanh-toan.js`: xác nhận tay → 409 `TIEN_VE_DA_XU_LY` khi `phienDaXuLy(p.ma_payos)` (Q3).
- `server/routes/wallets.js`: `reconcileWallet` — chưa có ví và sổ / thưởng / quà = 0 → không INSERT, ba cặp trước / sau đều null (P25, Q4).
- `server/routes/backup.js` (BACKUP_TABLES + BANG_KHONG_KHOI_PHUC), `server/utils/xoaTaiKhoan.js` (CHU_TU_DO `ghi_chu`) — đường song song K4.
- `client/src/components/DoiSoat.jsx`: nhóm thứ tư ĐÃ XỬ LÝ (xám), nút Đã xử lý / Mở lại (su_kien + `adjust_balance`), hàng nhập cách / ghi chú /
  PIN (password), chữ "Đã xử lý bởi … lúc … — cách — ghi chú"; điểm tách hai dòng. `npm run build` → `client/dist`.
- `kiem_tra_truoc_khi_giao.js`: đăng ký bài (`chayBaiThat`).
- Sau vá: **47 đạt · 0 hỏng**.

## Đột biến — `viec/DOISOAT-XULY-1/dot_bien.py` (đối chứng XANH 47 · 0; **21/21 BẮT**, 0 SỐNG / HỎNG / LẠC)
- Lần chạy đầu đối chứng ĐỎ (33 · 14): bản sao thiếu `cong_cu/gia_lap` (doiSoat.js nạp lười `bat_bien.js`) — K2, truy nguyên rồi sửa công cụ
  (khuôn CK-NOIDUNG-1), không đụng bài thử.

| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| nhóm da_xu_ly ở `xepDong` | BV-XL-NHOM | A2b |
| cùng vị từ ở mọi kỳ | VS-XL-KYNGAY | E1a |
| `su_kien` trên dòng báo | BV-XL-SUKIEN | A1 |
| dòng "ghi tiền vượt" không nút (Q5) | VS-XL-VUOT | A9 |
| bỏ `xac_nhan_tay` khi đã xử lý | BV-XL-XNTMAN | A10a |
| PIN chủ quán | BV-XL-PIN | A4a |
| quyền `adjust_balance` | VS-XL-QUYEN | A4g |
| ghi chú cắt trắng ≥ 3 | VS-XL-GHICHU | A4c |
| cách trong danh sách | VS-XL-CACH | A4d |
| điều kiện "chưa xử lý" trong câu ghi | BV-XL-HAILAN | A5a |
| dòng MỚI NHẤT (MAX id) | VS-XL-MOINHAT | A6e |
| chỉ loại báo tiền về không tạo đơn | VS-XL-LOAIBAO | A7a |
| không sửa dòng tiền gốc | VS-XL-SUAGOC | A3 |
| chặn xác nhận tay (Q3) | BV-XL-XNT | A12a |
| màn: nhóm thứ tư | BV-XL-MAN | A11a |
| tách điểm: `redeem` | BV-DIEM-TACH · VS-DIEM-TACH | C1 |
| màn: dòng điểm | BV-DIEM-MAN | C2 |
| P25 không đẻ ví 0đ | BV-P25 | D1 |
| P25 ba cặp null | VS-P25-DEM | D2 |
| P25 sổ ≠ 0 vẫn tạo ví (Q4) | VS-P25 | D3 |

Tên đột biến: BV-XL-NHOM, VS-XL-KYNGAY, BV-XL-SUKIEN, VS-XL-VUOT, BV-XL-XNTMAN, BV-XL-PIN, VS-XL-QUYEN, VS-XL-GHICHU, VS-XL-CACH, BV-XL-HAILAN,
VS-XL-MOINHAT, VS-XL-LOAIBAO, VS-XL-SUAGOC, BV-XL-XNT, BV-XL-MAN, BV-DIEM-TACH, VS-DIEM-TACH, BV-DIEM-MAN, BV-P25, VS-P25-DEM, VS-P25.

## Câu hỏi (cũ — đã trả lời ở phiếu)
Xem `ke_hoach.md` mục 7 (Q1–Q5) — mỗi câu có đề xuất của máy; chủ quán chỉ cần xác nhận hoặc chọn khác.
