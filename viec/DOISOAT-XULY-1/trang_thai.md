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

## Câu hỏi (cũ — đã trả lời ở phiếu)
Xem `ke_hoach.md` mục 7 (Q1–Q5) — mỗi câu có đề xuất của máy; chủ quán chỉ cần xác nhận hoặc chọn khác.
