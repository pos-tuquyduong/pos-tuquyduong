# KHOP-TIEN-2b — Khớp tiền vòng hai: đơn sàn, các đơn còn thiếu, nơi đọc mới; đưa 228 dòng "lệch đã biết" về 0

<!-- Chat POS bàn 54 soạn 27.12.2026, chủ quán bảo làm 27.12 13:34 ("thêm một vòng khớp tiền"). Kế hoạch gốc: viec/KHOP-TIEN-2/ke_hoach.md mục 10. Chat tự làm.
     Việc chỉ thêm / sửa BỘ KIỂM, không đụng một dòng mã quầy. Xếp SAU COMBO-1d (đơn combo trên sàn cần mã của việc đó). -->

## Làm gì
1. **Đơn sàn** (GrabFood, ShopeeFood): món lẻ, combo, giá riêng, sửa giá cả combo, giảm quán chịu, sàn huỷ. Trọng tài viết riêng bằng số nguyên lớn, không dùng lại hàm của máy chủ. So ở: màn giỏ sàn,
   đơn đã ghi, hoá đơn, bill túi, bill nội bộ, sổ combo, báo cáo ngày, báo cáo kênh, Đối soát ngày, từng dòng món. Tiền vào két phải 0.
2. **Đơn còn thiếu:** vãng lai trả QR; lẻ đúng 501đ; topping trong Giờ vàng; mã không có thật; hai voucher; voucher lớn hơn tiền món; quá số voucher; đợt nhân điểm (có và không có hệ số riêng);
   trừ tài khoản mẹ; gửi kèm chiết khấu gõ tay; dồn Giờ vàng + ví + tiền mặt lẻ; có quà mà trả cách khác; đợt + voucher; tài khoản trả đủ dù đã gõ khách đưa.
3. **Nơi đọc mới:** số tiền NẰM TRONG mã QR; dòng ở màn Đơn; tờ lưu quầy; App: số dư, sổ ví, sổ điểm.
4. **228 dòng lệch có sẵn** (Phát hiện COMBO-1c): trọng tài còn theo luật cũ ở ba chỗ chủ quán đã chốt lại 23.12 (SUA-TIEN-1: Q4 giảm hạng TỪNG LY, P3 món trong App giá niêm yết, P16 bill Giờ vàng in
   giá niêm yết + một dòng giảm). Sửa trọng tài theo quyết định, không sửa máy chủ. Từ đây bộ khớp phải ra **0**, có một dòng lệch là lỗi thật.
5. Ba báo oan của tầng ngẫu nhiên: điểm dự kiến (C5: trừ sẵn quà), "trả lại khách" khi tài khoản trả đủ, bất biến I20 quên tiền đợt giảm giá.

## Nghiệm thu
Tầng nhanh 0 chỗ hỏng; ngẫu nhiên ≥ 900 đơn 0 chỗ hỏng; đột biến ở máy chủ và ở bộ kiểm đều bị bắt; bài cũ thu_KHOPTIEN1, thu_KHOPTIEN2, thu_gia_lap xanh.

## Phạm vi
- viec/KHOP-TIEN-2b/**
- cong_cu/khop/**
- cong_cu/gia_lap/bat_bien.js
- cong_cu/thu_gia_lap.js
- cong_cu/thu_KHOPTIEN1.js
- cong_cu/thu_KHOPTIEN2.js
- cong_cu/thu_KHOPTIEN2B.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~350 dòng bộ kiểm + ~150 dòng thử.
**Phương án đơn giản nhất đã xét:** thêm vào đúng khung `cong_cu/khop` có sẵn, không dựng bộ kiểm thứ hai.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- Không sửa `server/`, `client/`, `ban_mau_pos/`. `kiem_tra_truoc_khi_giao.js` chỉ thêm dòng đăng ký bài thử.
- Không nới một phép so nào để cho qua: đổi số mong phải trỏ được tới quyết định của chủ quán.
