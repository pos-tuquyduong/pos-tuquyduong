# DONG-Y-2 — Bật BẮT BUỘC đồng ý Chính sách riêng tư (mã `CHUA_DONG_Y` đã hẹn ở hợp đồng v39)

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 14:30 (main f17fa62e). Đổi cửa `/api/kh` + dữ liệu khách → **CHỜ DUYỆT KẾ HOẠCH**.
     Nguồn: HOP_DONG_API_KH.md "Ghi chú v39" (DONG-Y-1) + mục "Đã hẹn — DONG-Y-1 (CHƯA bật)": "khi bật, khách chưa đồng ý bản bắt buộc nhận mã `CHUA_DONG_Y` (App mở màn
     đồng ý rồi gọi `POST /toi/dong-y`). Cửa nào trả, mã trạng thái, số bản bắt buộc lấy từ đâu: chốt ở phiếu bật sau." App KH đã có ô đồng ý khi đăng ký (07.12, KH-IOS-WEB-2).
     Chủ quán 02.12 (NĐ 356/2025): làm ô đồng ý lúc đăng ký, chính sách viết đúng. Server: server/utils/dongY.js, server/routes/kh/index.js, server/nang_cap/048_dong_y_chinh_sach.js. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code + hợp đồng, viết `ke_hoach.md` (trả lời ba câu "cửa nào trả / mã trạng thái / số bản bắt buộc lấy từ đâu" bằng đề xuất ĐƠN GIẢN NHẤT,
kèm cách không làm App cũ / App iPhone đang trên TestFlight bị khoá ngoài), push, DỪNG.

## Nghiệm thu (định hướng — kế hoạch chốt)
- Số bản bắt buộc do chủ quán đặt (gợi ý: ô số trong Cài đặt › App khách hàng, mặc định 0 = TẮT — bật xong mới có hiệu lực); không viết số cứng.
- Khách MỚI đăng ký mà không gửi / gửi bản nhỏ hơn bản bắt buộc → `CHUA_DONG_Y`, chưa tạo khách. Khách CŨ chưa đồng ý: KHÔNG chặn đăng nhập / xem; chặn đúng các cửa
  kế hoạch chọn (đề xuất: đặt đơn) bằng `CHUA_DONG_Y` để App mở màn đồng ý → `POST /toi/dong-y` → làm tiếp.
- Hợp đồng `/api/kh` số kế tiếp lúc gộp (chuyển `CHUA_DONG_Y` từ "Đã hẹn" lên bảng mã lỗi) + thư App KH. Bài thử đỏ trên gốc + đột biến; ca K5: khách đã đồng ý bản ≥ bắt buộc,
  công tắc tắt (0) → không chặn gì.

## Phạm vi
- viec/DONG-Y-2/**
- server/utils/dongY.js
- server/routes/kh/**
- server/routes/settings.js
- server/nang_cap/07*_*.js
- server/nang_cap/chay.js
- client/src/pages/CaiDat/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
- server/utils/maKhach.js

## Ngân sách
Kế hoạch tự ước lượng.

## Đổi cấu trúc DB
có thể (chỉ THÊM)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main.

## Chủ quán trả lời kế hoạch (10.12.2026 16:10, trang duyệt 09.12 qua chat POS bàn 50) — ĐỒNG Ý TẤT CẢ ĐỀ XUẤT
- **Câu 1 — Cho máy sửa thêm chỗ "nhập mã 6 số khi đăng ký":** ĐỒNG Ý đề xuất: Đồng ý.
- **Câu 2 — Khách cũ chưa tích đồng ý:** ĐỒNG Ý đề xuất: Chỉ chặn nút Đặt đơn; đăng nhập, xem menu, điểm, ví, nhận điểm, đổi quà vẫn được.
- Phạm vi thêm `server/utils/maKhach.js` (câu 1, G1 — chặn ở chỗ nhập mã 6 số khi đăng ký).
- Hạn gộp: cổng ĐẠT trước 18:00 11.12 (khai trương 12.12); không kịp thì dừng ở phần đã xong và báo, chat quyết gộp hay để sau.

## CHỜ CHỦ QUÁN CHỌN — MÁY KHÔNG LÀM PHẦN NÀY (chat POS bàn 50 đề xuất 10.12 16:40; chủ quán chưa quyết)
Máy làm đúng 2 câu đã duyệt ở mục trên (chỉ chặn `POST /don`). Mục dưới là ĐỀ XUẤT của chat, chỉ làm khi phiếu có dòng "Chủ quán duyệt" cho mục này.

### Đề xuất — chặn thêm để khớp Chính sách bản 3 Điều 3
Chính sách ghi khách chưa đồng ý thì "vẫn xem Menu, nhưng chưa thể đặt món, sử dụng ví và tích điểm bằng tài khoản". Chủ quán giữ câu này → máy làm cho ĐÚNG câu:
- `CHUA_DONG_Y` (cùng MỘT vị từ `canDongY`, K4) chặn thêm 4 cửa App ngoài `POST /don`: `POST /nhan-diem` (nhận điểm theo mã bill), `POST /nhan-ma-bill`
  (nhận ưu đãi khách mới), `POST /qua/:id/doi` (đổi điểm lấy quà), `POST /gift-card/nhap` (nạp gift card vào ví). Đăng nhập, xem menu / điểm / ví / đơn
  vẫn được. Quầy KHÔNG đổi (mua tại quầy theo Điều 2.2).
- Hợp đồng: bảng `ma_loi` của 4 cửa thêm `CHUA_DONG_Y` + ghi chú; App xử lý giống `POST /don` (mở màn đồng ý). Ca thử mỗi cửa: chưa đồng ý → 403/400 `CHUA_DONG_Y`
  khi đã bật; công tắc ngày bật = 0 → KHÔNG chặn (K5); đã đồng ý → qua.
