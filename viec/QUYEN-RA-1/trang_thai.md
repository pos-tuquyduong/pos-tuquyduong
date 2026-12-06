# QUYEN-RA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/QUYEN-RA-1`; cây sạch; HEAD = FETCH_HEAD = `3848f80` (không kéo gì). Kho nông (`--is-shallow-repository` = true), không lệch → không cần `--unshallow`.
- `git log --oneline -3`:
  - `3848f80 PHIEU: QUYEN-RA-1 — chat ban 47 (ra quyen theo yeu cau chu quan 06.12)`
  - `174d132 Merge pull request #159 from pos-tuquyduong/viec/TRAM-KHOA-1`
  - `1f20a6b TRAM-KHOA-1: chat ban 47 soat lan cuoi, HEAD DA KIEM 46d2fa6b`

## Tiến độ
- Bước 1–2 xong.
- Bước 3 xong: `ke_hoach.md` (mục 1–11) + bảng rà A1 (mục 12) sinh bằng `python3 viec/QUYEN-RA-1/ra_quyen.py --ghi` (thoát 0: 337 đường, 194 có chặn,
  tự kiểm `checkPermission(` ĐỦ, 0 dòng chưa đọc tay). Cột "Đọc tay" lấy từ `viec/QUYEN-RA-1/doc_tay.json` (194 dòng, 3 agent đọc tay theo nhóm Kho /
  routes a–m / routes o–w + nd, mỗi dòng có chứng cứ file:dòng; mình đã đọc lại các dòng LỆCH nặng: `settings.js:118-130`, `Settings.jsx:45-52, 784-790, 950-956,
  1075-1080, 1136-1139, 1392-1398, 1686-1692, 1773-1780`, `Customers.jsx:255-275, 443-447`, `CaiDat/GiaoHang.jsx:93-104`, `kho/duong.js:186-192`,
  `Kho/DanhSachMon.jsx:100-105`, `Kho/DinhMuc.jsx:70-75`, `damages.js:145-152`, `backup.js` cổng, `users.js:20-26`, `product-groups.js:38-44`).
  Kết quả đọc tay: KHỚP 123 · LỆCH 44 · KHÔNG CÓ NÚT 27.
- Agent soát kế hoạch (chỉ đọc, 4 câu): lần 1 `CẦN SỬA — 6`; đã sửa cả 6 trong `ke_hoach.md` (ghi ở mục 11 của kế hoạch).
- `npm test` trên HEAD (chưa đổi code): lần đầu ĐỎ 3 bài vì kho nông (`thu_BH2` G1 `bad revision 'cbbb809..HEAD'`, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2) —
  không phải lỗi mã; `git fetch -q --unshallow origin viec/QUYEN-RA-1` (chỉ tải lịch sử) → chạy lại: PASS 174 · FAIL 0 · CẢNH BÁO 1.
- Phiếu "Chờ duyệt kế hoạch" → commit, push, DỪNG. Chờ chủ quán trả lời Q1–Q6 (mục 7 của `ke_hoach.md`).

## Câu hỏi
Ở `ke_hoach.md` mục 7 (Q1–Q6). Q4 xin thêm 7 file client vào `## Phạm vi` của phiếu.

## Phát hiện
Ở `ke_hoach.md` mục 8 (gồm đề xuất luật A9).
