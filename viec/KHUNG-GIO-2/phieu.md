# KHUNG-GIO-2 — Cổng kiểm A13 quá trần thời gian: bộ bài thử đã chạy ~990–1.003 s, trần 900 s / lệnh, job `cong-chay` 30 phút → PR nào cũng đỏ oan, phải chạy lại

<!-- Chat POS bàn 52 soạn 22.12.2026. Chủ quán đồng ý 22.12 19:21 ("7 đồng ý" — câu chat hỏi: nâng trần thời gian cổng, đổi bộ khung đang đóng băng).
     Việc thường (khung) — chạy thẳng tới hết, không dừng chờ duyệt kế hoạch. Model: **Opus**. -->

## Bằng chứng
- `tu_chay/cong.js` A13: mỗi lệnh trong `lenh_bai_thu` + `lenh_kiem_day_du` chạy với `timeout: 900000` (grep `900000`).
- `.github/workflows/cong.yml` job `cong-chay` `timeout-minutes: 30` (KHUNG-GIO-1, chủ quán cho phép 07.12); khoá ở `tu_chay/thu_cong.js` (Q3) và `tu_chay/cong_github.yml`.
- Đo: LOI-NHO-1 `--day-du` 1.003 s (Phát hiện 9); KHOP-TIEN-1 `npm test` ~990 s trên máy mây; PR #258 lượt đầu A13 rỗng (quá giờ) → phải chạy lại job.

## Phải làm (chọn cách ĐƠN GIẢN nhất, đo trước khi chọn)
1. Đo thật từng lệnh A13 (chạy riêng, máy không bận việc khác — K8 HOC-2b) và ghi `trang_thai.md`.
2. Xem `--day-du` có chạy lại toàn bộ `npm test` không. Nếu có → đề xuất A13 chỉ chạy lệnh bao trùm một lần (bỏ chạy trùng) thay vì nâng trần — cách này giảm nửa thời gian.
3. Nếu vẫn cần: nâng trần mỗi lệnh A13 + `timeout-minutes` của `cong-chay` (cả `cong.yml` và `tu_chay/cong_github.yml`, đổi khoá Q3 trong `thu_cong.js` CÙNG lúc) với
   khoảng dư ≥ 50 % so với số đo; trần là MỘT hằng số có tên, không rải số.
4. Thông báo khi quá giờ phải nói rõ "quá trần N s" (hiện A13 in rỗng — khó biết là quá giờ).
5. Cập nhật `tu_chay/THIET_KE.md` đúng chỗ mô tả trần (grep "KHUNG-GIO-1").

## Nghiệm thu
- Bài thử khung (`node tu_chay/thu_cong.js` hoặc tương đương) đỏ trên gốc ở ca mới (trần / thông báo quá giờ) → xanh sau vá; đột biến đưa trần cũ / thông báo rỗng trở lại → bắt.
- PR ĐẦU TIÊN sau khi gộp KHUNG-GIO-2 (và chủ quán chạy `bash tu_chay/cai_dat.sh`): job `cong-chay` XANH ngay lượt đầu, log có dòng thời gian từng lệnh + trần mới. PR của chính việc này vẫn bị chấm bằng cổng của main (`pull_request_target`) — A13 quá giờ thì chat chạy lại job như PR #258.
- Không đổi kết quả đạt / hỏng của bất kỳ bài nào.

## Phạm vi
- viec/KHUNG-GIO-2/**
- tu_chay/cong.js
- tu_chay/thu_cong.js
- tu_chay/cong_github.yml
- tu_chay/THIET_KE.md
- kiem_tra_truoc_khi_giao.js
- .github/workflows/cong.yml

## Ngân sách
~30–80 dòng.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG bớt / tắt bài thử nào để chạy nhanh hơn (K8). KHÔNG sửa code `server/`, `client/`.
- Chỉ push `git push -u origin viec/KHUNG-GIO-2`. Không đụng `main`, không merge, không tạo PR.

## Chat sửa phiếu 22.12 (trả lời Câu hỏi 2fbdc769)
- Câu 1: Phạm vi viết lại mỗi file một dòng (lỗi soạn phiếu của chat — `phamViTuChu` lấy chữ đầu mỗi dòng). `package.json` bỏ (máy báo không cần); `kiem_tra_truoc_khi_giao.js` được sửa ĐÚNG hai chỗ máy nêu: thêm phép khoá "`--day-du` chỉ THÊM phép" + nâng `NGUONG_THU_CONG_DON_VI` 142 → 145 do thêm 3 đơn vị ca (không bớt phép nào — K8).
- Câu 2: đồng ý đổi nghiệm thu như đề xuất (đã sửa mục Nghiệm thu).
- Phát hiện `thu_gia_lap.js` 94,1 s sát mốc 96 s: không nới — chat báo chủ quán.
