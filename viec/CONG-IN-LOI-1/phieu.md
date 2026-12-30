# CONG-IN-LOI-1 — cổng GitHub đỏ thì phải nói đỏ ở phép nào

<!-- Chat POS bàn 54 soạn và làm 27.12.2026 (main 00d5a52b). Đổi bộ khung cổng → CHỜ chủ quán đồng ý mới gộp. Chủ quán ĐỒNG Ý 29.12.2026 20:05 (câu C7). -->
Bằng chứng: PR #287, #288, #290 đỏ A13 `PASS n · FAIL 1` nhưng nhật ký chỉ in 20 dòng cuối, không thấy tên phép; chạy lại thì xanh. 11 lượt đo riêng đều xanh nên không bắt được phép thất thường.

## Phải làm
- A13 đỏ → in thêm các dòng ✗ nằm trước 20 dòng cuối (≤ 30 dòng, ≤ 600 chữ một dòng). KHÔNG đổi cách chấm đạt / đỏ.

- Ghi quyết định 30.12.2026 13:34 của chủ quán vào `QUYET_DINH_CHU_QUAN.md`: chat POS được cài bộ kiểm thay chủ quán, bỏ Replit.

## Phạm vi
- viec/CONG-IN-LOI-1/**
- tu_chay/cong.js
- tu_chay/thu_cong.js
- kiem_tra_truoc_khi_giao.js
- QUYET_DINH_CHU_QUAN.md

## Ngân sách
~10 dòng.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Không đổi luật chấm, trần thời gian, danh sách phép. `kiem_tra_truoc_khi_giao.js` chỉ NÂNG `NGUONG_THU_CONG_DON_VI` 148 → 149.
