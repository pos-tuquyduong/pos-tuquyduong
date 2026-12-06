# Thư POS → App KH: ghi lại khách đồng ý Chính sách riêng tư (DONG-Y-1, hợp đồng v37 TẠM (viết v27, ghép main v36 → v37) — chat đánh lại số khi gộp)

Chủ quán chuyển giúp thư này sang chat App KH (và App iPhone). Chi tiết kỹ thuật: `HOP_DONG_API_KH.md`, mục "Ghi chú v37".
Nhánh riêng — POS gộp tối CN 06.12, SAU khi App báo "App đã gộp" và sau XOA-TK-1 → THONG-BAO-1 → WALLET-1.

## Việc này là gì
Theo NĐ 356/2025, quán phải chứng minh được khách đã đồng ý Chính sách riêng tư: bản số mấy, lúc nào. POS chỉ lưu SỐ BẢN + giờ; nguyên văn chính
sách, số bản hiện hành, bản nào bắt buộc đều do App giữ. Không đổi luồng đăng nhập cũ — App chưa gửi gì thì mọi thứ chạy như hôm nay.

## App cần làm
1. **Đăng ký / đăng nhập bằng mã** (`POST /dang-nhap/xac-minh`): khi khách tích "Tôi đồng ý Chính sách riêng tư", gửi thêm
   `dong_y_chinh_sach: <số bản>` (số nguyên 1–9999, KHÔNG gửi chuỗi). Khách MỚI gửi sai kiểu → 400 `YEU_CAU_KHONG_HOP_LE` (chưa tạo tài khoản, mã
   vẫn dùng lại được). Khách cũ gửi sai → bị bỏ qua.
   **Khách KHÔNG tích đồng ý → BỎ HẲN trường `dong_y_chinh_sach`, đừng gửi `null`:** `null` là sai kiểu → khách MỚI nhận 400, không đăng ký được.
2. **Biết khách đã đồng ý tới bản nào:** `GET /toi` có `khach.dong_y_phien_ban` (số, hoặc `null` = chưa đồng ý bản nào — vd khách quầy tạo hộ).
   Nhỏ hơn bản hiện hành của App (hoặc `null`) → App mở màn đồng ý.
3. **Khách bấm đồng ý bản mới:** `POST /toi/dong-y` (token) `{ phien_ban: <số> }` → `{ success: true, dong_y_phien_ban }`. Gửi lại cùng số / số cũ
   hơn không lỗi, chỉ trả số đang lưu.
4. **Chưa có:** bắt buộc đồng ý (`CHUA_DONG_Y`) — mới ghi ở "Đã hẹn", chưa bật. Xoá tài khoản giữ dòng đồng ý (chỉ mã khách).

## Không đổi
Câu trả lời của `xac-minh`, `dang-nhap/mat-khau`, `PUT /toi` giữ nguyên (không có `dong_y_phien_ban`). Không mã lỗi mới.
