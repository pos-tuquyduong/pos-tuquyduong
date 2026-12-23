# BAN-SAO-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/BAN-SAO-1` · cây sạch · HEAD `cb65557` = FETCH_HEAD `cb65557` (không cần kéo).
- `git log --oneline -3`:
  ```
  cb65557 PHIEU: BAN-SAO-1 — KHOP-TIEN-1 đã gộp, thêm mục Ngân sách / Thư viện mới / Soát bảo mật
  3a345d4 GOP-MAIN: BAN-SAO-1 ghép main bc43ad4f (KHOP-TIEN-1 đã gộp — cong_cu/khop/ có sẵn)
  bc43ad4 Merge pull request #259 from pos-tuquyduong/viec/KHOP-TIEN-1
  ```
- Commit `PHIEU: BAN-SAO-1` có trong lịch sử.

## Giai đoạn
- 23.12 — bước 2 (đọc) + bước 3 (kế hoạch). Phiếu: đụng tiền → **CHỜ DUYỆT KẾ HOẠCH** — dừng sau khi push `ke_hoach.md`.
- 23.12 — `ke_hoach.md` viết xong; agent phụ chỉ đọc soát theo 4 câu → đã sửa (khoá chung `--require` cho tiến trình con, chặn kết nối IP viết thẳng,
  bỏ đồng hồ giả vì 30 cột `CURRENT_TIMESTAMP` của SQLite, nút GitHub không tự so lần trước, thêm ca A2, ghi file đích D2, đánh dấu Q6 đổi mục Phải làm).
- Số đo nền: `node cong_cu/khop/chay.js` 43 đơn · 8765 phép · 80 chỗ hỏng · 11,1 s; `--so 300 --hat 7` 300 đơn · 54204 phép · 352 chỗ hỏng · 68,4 s.
- **DỪNG — chờ chủ quán duyệt kế hoạch** (phiếu: đụng tiền).

## Câu hỏi
Chi tiết + đề xuất ở `ke_hoach.md` mục "Câu hỏi cho chủ quán" (Q1–Q7). Tóm tắt:
- Q1 App KH thật: phiên không mở được kho `tuquyduong/APP-KH` (người gác chặn `add_repo` và `git ls-remote`); cần biết kho công khai hay riêng + tên biến địa chỉ POS của App.
- Q2 Nút GitHub: máy không được tạo `.github/workflows/tong_duyet.yml` (deny `Edit(./.github/**)` + cổng A9) → đề xuất máy viết mẫu, chủ quán dán lên GitHub một lần.
- Q3 Trang Tổng duyệt đỏ sẵn vì 80 lệch cũ → đề xuất tách "ĐỎ MỚI / như lần trước" bằng `--so-voi`.
- Q4 Thêm `cong_cu/tu_thu/chay.js` vào Phạm vi (một dòng export `taoBo`).
- Q5 Chia 1a ≈ 2.050 dòng / 1b ≈ 500 dòng; một ngày bán không rải theo giờ thật.
- Q6 Mất mạng = cắt mạng máy tính bảng 5 s thay vì tắt máy chủ.
- Q7 Tài liệu Project (KET_QUA_THU_BAN_SAO_21122026, DANH_SACH_THU_TAY_*) không có trong kho.

## Phát hiện
- Khoá mạng của `cong_cu/tu_thu/chay.js` (fetch + dns) tự ghi hở với IP viết thẳng (`:33`); máy chủ gia_lap nghe mọi giao diện (`server/index.js:242` không host).
  Việc này bịt trong phạm vi bản sao (P0); các bộ tu_thu / khop chạy trực tiếp vẫn hở như cũ — đề xuất việc sau dùng chung `khoa.js`.
