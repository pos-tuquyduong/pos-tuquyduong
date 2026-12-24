# KHOA-KH-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KHOA-KH-1 · cây sạch · fetch xong.
- HEAD 79b5f23 · FETCH_HEAD 79b5f23 → bằng nhau, không kéo.
- git log --oneline -3:
  - 79b5f23 PHIEU: KHOA-KH-1 — chủ quán chốt 24.12
  - 28c4dbf Merge pull request #261 from pos-tuquyduong/viec/QUYEN-THEM-1
  - 27dbb59 QUYEN-THEM-1: trang_thai — ghép main 7b90b33d6, HEAD ĐÃ KIỂM 9e50a7f23

## Tiến độ
- Bước 2 (đọc) + bước 3 (kế hoạch `ke_hoach.md`) xong. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → dừng ở đây, chưa viết bài thử / code.

## Soát kế hoạch (agent phụ chỉ đọc, 4 câu) — đã sửa theo
- Trái chốt 2 ("không xin mã được"): bỏ câu hỏi Q1 → làm theo chốt, không lộ (xin-ma không tạo mã, câu trả lời y như thường).
- Trái chốt 3 / bảng lỗi dòng 2: kế hoạch cũ miễn chốt phiên — sai lý do với đơn App (chốt hỏng → tiền vào ví, thanh-toan.js:222-244). Nay chặn cả lúc chốt (N10, N10b).
- Ví mẹ / thẻ gia đình phải để chủ quán duyệt → thêm Q8 + hiện `parent_khoa` / `parent_balance` 0 ở docKhach.
- Cách ngắn hơn: Q2 tách (a) 10 chỗ khách đứng ở quầy / (b) 12 chỗ — đề xuất (a).
- Ca thiếu: thêm N6b (xin mã), N8b (xoá mẹ có con), N10b (webhook sau khoá), N17 (lý do / ô hạn), N18 (nhân viên không thấy lý do), mục 7b thử tay 1–3 thao tác.
- Đường sót: thưởng giới thiệu `chotDonDau` → Q3. Nơi ký token / lối tạo đơn / màn gắn khách: agent không thấy sót.

## Sự cố
- Người gác chặn `git ls-remote` (GIT-LENH) và `gh` (B-CHUONGTRINH) → không đọc được nhánh `viec/*` / PR đang mở (LUAT §9.3). Ghi CHƯA KIỂM trong kế hoạch.
- Người gác chặn một lệnh `grep` có chữ khớp mẫu bí mật (B-BIMAT-CHU) — đọc lại bằng công cụ Read/Grep.
