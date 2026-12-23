# KHOP-TIEN-2 — Bộ kiểm tiền phần 2: danh sách trắng MỌI trường số (không còn "xanh oan") + các đơn / nơi còn thiếu của KHOP-TIEN-1

<!-- Chat POS bàn 52 soạn 23.12.2026. Chủ quán 23.12 (nguyên văn): "KHOP: C1 C5 giải thích lại C2,3,4 ok đồng ý, C6 KHOP-TIEN-2" → KHOP-TIEN-1 gộp (PR #259,
     main bc43ad4f) phần đã làm; phần còn lại vào phiếu này. Việc ĐỤNG TIỀN (kiểm tiền) → **CHỜ DUYỆT KẾ HOẠCH** + Bảng tình huống lỗi. Model: **Opus**.
     Lần chạy đầu: CHỈ đọc + `ke_hoach.md` rồi DỪNG chờ duyệt. Không sửa code ngoài `viec/KHOP-TIEN-2/`. -->

## Mục tiêu (lời thường)
KHOP-TIEN-1 đã có trọng tài, 43 + 500 đơn giả lập, 103 đột biến. Qua 4 lần soát, mỗi lần lại lộ vài con số màn hình / tờ in / App vẽ mà bộ kiểm CHƯA đọc
(nếu sau này các số đó sai, bộ kiểm vẫn xanh). Phiếu này đổi CÁCH khai báo cho kín, rồi mới lấp phần còn thiếu.

## Phải làm — theo thứ tự
1. **Danh sách trắng trường số (C6 — làm TRƯỚC):** mỗi nơi đọc (câu trả lời thô của `tinh-thu`, `/hoa-don`, từng dòng bill theo khoá, báo giá, đặt đơn, danh sách
   đơn, chi tiết đơn App, màn khách, báo cáo…) có MỘT danh sách mọi trường số; mỗi trường phải được **đọc + so với trọng tài** hoặc ghi **"bỏ có chủ ý: <lý do>"**.
   Trường mới chưa xếp → bài báo HỎNG (khoá theo cấu trúc, không dò chuỗi — K3). Kèm 7 đột biến người soát lần cuối của KHOP-TIEN-1 đã dựng + 10 trường C6
   (đợt từng dòng giỏ quầy, điểm trước / hiện có trên tờ in + bill App, quà App, giảm / đã trả / phí giao App) + sửa L4 (`k?x` kiểm cả tên đại lượng).
2. **Các dòng ✗ / ½ của C2** (bảng đầy đủ ở `viec/KHOP-TIEN-1/trang_thai.md` mục "Câu hỏi (lượt 2)" — đã nằm trên main): nơi đọc H1, H2 `tinhGio`, H3, H6 liên 2 /
   in lại / ô mã tiền thừa, H7, H9–H11, H12 các báo cáo còn lại, H13 Đối soát đầy đủ, H14, H15 giao dịch ví, H17–H18 trang App còn lại, H19, H20; đơn D01 (QR),
   D03 mốc 501, D05 topping trong Giờ vàng, D09, D12, D13 phần còn lại, D14 thưởng tỉ lệ, D16 ví mẹ, D18 đợt nhân điểm, D19–D23, D24, D26–D29, D32, D33, D35–D45
   phần thiếu; trọng tài thêm chiết khấu tay, hoàn ví cũ, đền, làm lại, nạp, gift, thẻ hạng, kênh, hộ, mã Ahamove; 15 đột biến ✗ của mục 7.
   Kế hoạch được phép **chia đợt** (KHOP-TIEN-2a / 2b…) nếu quá lớn — đề xuất cách chia, chủ quán duyệt.
3. **Hai câu chủ quán chưa chốt** (C1 làm tròn số giảm hay giá sau giảm · C5 điểm dự kiến trừ quà): trọng tài giữ như hiện tại tới khi có dòng PHIEU ghi câu trả lời.

## Dùng lại — không viết lại
`cong_cu/khop/**` (trọng tài, so, đọc nơi, dựng, đặt, sinh, chạy), `cong_cu/gia_lap/**`, `viec/KHOP-TIEN-1/dot_bien.py` (khuôn đột biến chạy từng tên + đối chứng).

## Nghiệm thu
- Danh sách trắng: thêm một trường số giả vào câu trả lời của từng nơi → bài HỎNG đúng câu; gỡ một trường đang đọc khỏi phần so → HỎNG.
- Mỗi dòng C2 được làm: có đơn + nơi đọc + đột biến BẮT, có đối chứng; tầng nhanh chỉ đỏ ở lệch thật đã xếp (P-số); ca K5 không báo oan.
- `git diff origin/main -- server/ client/src/` rỗng.

## Phạm vi
- viec/KHOP-TIEN-2/**
- cong_cu/khop/**
- cong_cu/thu_KHOPTIEN1.js
- cong_cu/thu_KHOPTIEN2.js
- kiem_tra_truoc_khi_giao.js (CHỈ THÊM đăng ký — CLAUDE.md §6)
- cong_cu/gia_lap/** (chỉ khi kế hoạch chỉ ra cần mở rộng khung, ghi rõ từng chỗ; không đổi phần an toàn A1/A2)

## Ngân sách
Kế hoạch tự ước lượng và đề xuất chia đợt nếu > ~2.000 dòng.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không — không mở route mới; bài chỉ chạy trên kho tạm, không nối Turso / production, không đọc `.env`.

## Cấm
- KHÔNG sửa `server/`, `client/src/`, `tu_chay/`. KHÔNG nới phép nào để hết đỏ (K8) — lệch thật thì ghi Phát hiện cho SUA-TIEN-1 / việc sau.
- Chỉ push `git push -u origin viec/KHOP-TIEN-2`. Không đụng `main`, không merge, không tạo PR.

## Chủ quán duyệt kế hoạch — 23.12.2026
Nguyên văn 13:07 (khối "K2: Q1 3 đợt, Q2 Q3 đồng ý"): "Còn lại đồng ý hết".
- **Q1:** chia **3 đợt**. Phiếu này = **KHOP-TIEN-2a** (danh sách trắng + 7 đột biến người soát + 10 trường C6 + L4). 2b, 2c chat soạn phiếu riêng sau khi 2a gộp.
- **Q2, Q3:** đồng ý như đề xuất mục 11.
- **C1, C5 đã chốt** (chủ quán 23.12, ghi ở SUA-TIEN-1): C1 = làm tròn **số tiền giảm** nửa lên tới 1đ; C5 = điểm dự kiến trừ sẵn quà chào mừng; thêm: giảm hạng **theo
  từng ly** (SUA-TIEN-1 Q4). Trọng tài đổi theo các luật này khi SUA-TIEN-1 gộp (phiếu sau); trong 2a giữ trọng tài như hiện tại, chỉ ghi chú.
- Máy làm tiếp ngay.
