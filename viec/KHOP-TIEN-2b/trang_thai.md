# KHOP-TIEN-2b — Trạng thái (chat POS bàn 54 tự làm, 27.12.2026)

Tách từ `viec/COMBO-1d` (PR #291); gộp sau việc đó. Phiếu: `phieu.md`.

## Ảnh hưởng
ĐỔI: chỉ bộ kiểm (`cong_cu/`), thêm một dòng đăng ký bài thử. PHẢI GIỮ NGUYÊN: `server/`, `client/`, `ban_mau_pos/` — không đụng một dòng, nên quầy và App không đổi gì.

## Kết quả
- Tầng nhanh: 109 đơn, mỗi đơn so ở mọi nơi hiện số tiền: **0 chỗ lệch** (trước 228).
- Ngẫu nhiên: 2.100 đơn (hạt 27122026, 4321, 99 --combo: mỗi hạt 300; 1, 2712, 77 --combo: mỗi hạt 400): **0 chỗ lệch**.
- Không tìm ra lỗi tiền nào ở máy chủ, quầy, App. 228 dòng cũ là do trọng tài còn tính theo luật trước 23.12.

## Số mong đổi — mỗi chỗ một quyết định của chủ quán
| Đổi | Căn cứ |
|---|---|
| Giảm hạng làm tròn từng ly rồi nhân số lượng (trước: cả dòng) | SUA-TIEN-1 phieu.md, "Chủ quán trả lời 23.12", Q4 |
| Món trong App: giá niêm yết | SUA-TIEN-1 P3, hợp đồng v67 |
| Bill trong Giờ vàng: giá niêm yết + một dòng "Giảm Giờ vàng" | SUA-TIEN-1 P16, hợp đồng v67 |
| Điểm dự kiến ở giỏ / báo giá trừ sẵn quà chào mừng | SUA-TIEN-1 C5 |
| Tài khoản trả đủ thì "trả lại khách" = 0 dù có gõ khách đưa | thu ngân không cầm tiền; đơn ghi khách đưa 0 |
| Bất biến I20 trừ thêm tiền đợt giảm giá | cột `discount` gồm đợt (orders.js totalDiscountAmount) |
| Mã không có thật: giỏ báo lỗi, đơn bán như không mã | hành vi có sẵn, khoá ở D3 thu_P26c |

## Chỗ vá → đột biến
19 đột biến, 19 BẮT, đối chứng xanh. Lượt đầu 17 BẮT, 2 LẠC vì ca M6 sập thay vì báo đỏ; sửa ca rồi chạy lại 2 cái đó: BẮT.
`VS-SAN-PHI-SAU-GIAM` · `VS-SAN-VE-QUEN-THUE` · `VS-SAN-DOI-SOAT` · `VS-SAN-CHENH-GIA-QUAY` · `VS-QR-SAI-TIEN` · `VS-APP-SO-DU` · `VS-VOUCHER-QUA-SO` · `VS-DIEM-DU-KIEN-QUEN-QUA` · `VS-ME-CHIA-SAI` · `BV-HANG-THEO-DONG` · `BV-GIA-NIEM-YET` · `BV-TO-LUU-GIA` · `BV-DIEM-DU-KIEN` · `BV-TRA-LAI` · `BV-VOUCHER-TOI-DA` · `BV-I20-DOT` · `VS-QR-DO-CHUOI` · `VS-TT-SAN-LE-MON-CUOI` · `VS-TT-SAN-TRON-XUONG`

## Phát hiện
1. Khách có quà chào mừng mà trả tiền mặt / QR: giỏ hứa ÍT hơn số điểm cộng thật (vd hứa 6, cộng 8). Đúng quyết định C5, chỉ lệch theo hướng có lợi cho khách.
2. Khách nhập mã sai mà nhân viên vẫn bấm In thì đơn bán giá không mã. Giỏ có báo lỗi trước khi in.
3. Còn cho vòng sau (2c): hoàn tiền một phần, gói trả trước, thẻ quà, nạp ví, huỷ đơn combo có đền.

SOÁT LẦN CUỐI: chat soát thay

## Kiểm cuối
- `node kiem_tra_truoc_khi_giao.js --day-du` trên `161d4d58`: PASS 281 · FAIL 0 · CẢNH BÁO 3. Commit sau đó chỉ thêm hồ sơ trong `viec/KHOP-TIEN-2b/`.
- Sau khi ghép main có COMBO-1d (bảng điều khiển sàn) tại `772ba5df`: 109 đơn mẫu, 47.492 phép, 0 chỗ lệch; thu_KHOPTIEN1 106 · 0, KHOPTIEN2 121 · 0, KHOPTIEN2B 20 · 0. `--day-du` cho bản ghép: cổng cong-chay của GitHub.

## Báo cáo
```
VIỆC:        KHOP-TIEN-2b — Khớp tiền vòng hai
ĐÃ SỬA:      cong_cu/khop/don_2b.js + trong_tai_san.js (mới), trong_tai.js giamHangDong, so.js giaTrenBill, bang_noi.js tienTrongQr + 6 nơi đọc, gia_lap/bat_bien.js I20
BÀI THỬ:     thu_KHOPTIEN2B trên bản chưa vá → đỏ; sau khi vá → 20 · 0; KHOPTIEN1 106 · 0, KHOPTIEN2 121 · 0, gia_lap 212 · 0
ĐÃ RÀ K4:    ba chỗ dùng `tungLy`, mọi nơi so tiền món trên bill (hoá đơn, tờ in, tờ lưu, bill App, món App); mã quầy không đổi
CHƯA KIỂM:   máy in thật; số trên Turso thật; ba loại đơn ở Phát hiện 3
GIT:         xem `git log --oneline -3` của nhánh
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 0 · BỎ 0
```

## Bài học
- KHOÁ: bộ khớp không được có "lệch đã biết" — `thu_KHOPTIEN2B` C1 đòi đúng 0. 228 dòng giả để lâu thì lỗi thật lẫn vào không ai thấy.

HEAD ĐÃ KIỂM: 772ba5df
