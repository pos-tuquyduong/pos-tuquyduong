# SAOLUU-NHE-1 — sao lưu đêm gọn, có cả ảnh, vẫn lên Google Drive đang có

<!-- Chat POS bàn 55 soạn và làm 29.12.2026 (main 0d4c04b0). Chủ quán 29.12 12:40: "phương án tối ưu và đơn giản nhất… sử dụng được những gì có sẵn và miễn phí"; 18:42: "cái nào thuộc pos có thể làm luôn thì hãy làm luôn đi, cứ đúng theo luật". Hạ tầng, không đổi luật tiền → chạy thẳng. -->
Vì sao (đo ở RA_BAOCAO_SAOLUU_29122026.md, kho giả): tệp Excel đêm dựng trọn trong bộ nhớ của chính máy chủ quầy — 8.000 đơn tốn thêm ~380 MB, 36.000 đơn ~1,2 GB; đọc LIMIT 5 OFFSET n nên số dòng kho phải quét tăng theo bình phương; ảnh món, ảnh hoá đơn nhập, tiếng báo không nằm trong bản sao nào.

## Nghiệm thu
- A1 `GET /backup/tu-dong?dang=nen` (khoá `posk_`): tệp `.jsonl.gz` ghi dần ra đĩa rồi mới gửi, kèm cỡ + SHA-256 ở tiêu đề; đủ mọi trang, cùng nội dung với tệp Excel (cùng `boCot`, cùng lọc khoá), thêm sổ thay đổi Cài đặt (chỉ để xem, không khôi phục).
- A2 `GET /backup/tu-dong` KHÔNG tham số: giữ nguyên Excel (script Drive đang chạy).
- A3 Mọi đường đọc bảng để sao lưu đi theo mốc, không OFFSET; chụp mốc cuối của mọi bảng ở MỘT câu đầu → đơn bán chen giữa lúc đọc không thành dòng con mồ côi.
- A4 `GET /backup/tu-dong/anh?sau=<mốc>`: chỉ ảnh / tiếng mới hoặc vừa đổi từ mốc, gói theo cỡ; hết thì 204. Không mất tấm nào khi hai tấm cùng giây.
- A5 Khôi phục và xem trước đọc được tệp nén (toàn bộ) như tệp Excel — cùng mọi cổng chặn; tệp cụt, tệp lạ → 400, không đổi gì. Diễn tập: chép vào máy trống, số dòng từng bảng và tổng tiền khớp.
- A6 Khôi phục tệp ảnh: thêm tấm còn thiếu; tấm đang có chỉ thay khi tấm trong tệp MỚI HƠN; không xoá tấm nào (bổ sung sau soát lần 1: chép nhiều tệp đêm theo thứ tự nào cũng ra bộ ảnh cuối).
- A7 Tải tay "Tải tất cả": kho nhỏ vẫn Excel; kho lớn tự chuyển sang tệp nén, tên đúng đuôi (cả màn Dọn dữ liệu thử).
- A3b Nạp / trừ tài khoản chen giữa lúc dựng: số dư trong tệp vẫn khớp sổ trong tệp (soát lần 1).
- A4b Sửa phiếu nhận: ảnh hoá đơn chép sang phiếu mới cũng được gửi (soát lần 1).
- A8 Có khoá mà quá 36 giờ không ai lấy bản sao → báo về điện thoại chủ quán (mỗi ngày một lần) + chữ đỏ ở thẻ Sao lưu tự động.

## Phạm vi
- viec/SAOLUU-NHE-1/**
- server/routes/backup.js
- server/utils/saoLuuNen.js
- server/utils/khoiPhuc.js
- server/utils/khoaSaoLuuPos.js
- server/thong_bao_nv/tinh.js
- server/thong_bao_nv/duLieu.js
- server/thong_bao_nv/duong.js
- server/kho/anhPhieu.js
- client/src/pages/Settings.jsx
- client/src/pages/CaiDat/AmThanh.jsx
- client/src/pages/CaiDat/KhoaSaoLuuPos.jsx
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~300 dòng mã.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không đổi luật khôi phục (máy đang bán không nhận sổ tiền; PIN; máy trống). Không đổi dạng câu trả lời của cửa cũ. Không ghi khoá ra log. Không đụng `/api/kh`.
