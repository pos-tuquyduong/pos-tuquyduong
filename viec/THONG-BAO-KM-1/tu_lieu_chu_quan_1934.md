# Tư liệu chủ quán 08.12 19:27–19:34 cho THONG-BAO-KM-1 (chat POS chép)

## 1. Giao diện — chủ quán: bản 2 (7 mục) "chưa thông minh, chưa đơn giản, khó thao tác" → làm theo DEMO BẢN 4 (bản gọn)
https://claude.ai/artifact/LCnfuh8qDFsxWmobK2eERV — MỘT màn (điện thoại trước), từ trên xuống:
- **Gợi ý hôm nay** (máy tự nhận ra, tin soạn sẵn, bấm Xem → Gửi): món mới vừa thêm chưa báo · N khách ≥ 30 ngày chưa ghé · (sau này thêm gợi ý khác — xem mục 3).
- **Sắp gửi** (Huỷ) · **Đã gửi** (mỗi dòng: N mở · N đơn; bấm vào → BÁO CÁO TIN: gửi tới N máy, khách đã mở N (%), đơn 24h + tiền, máy đã gỡ, tách iPhone / Android / trình duyệt, "Gửi lại tin này").
- **Tự động** (công tắc): Đơn đã sẵn sàng · Giờ vàng bắt đầu · Chúc mừng sinh nhật · Mời khách lâu chưa ghé (mỗi khách ≤ 1 lần / tháng).
- Nút đáy "+ Gửi tin cho khách" → tấm 2 bước: (1) **Muốn báo gì** (Món mới · Mã săn sale · Giờ vàng · Mời quay lại · Sự kiện · Tin quán) — máy tự điền chữ, "mở tới", nhóm khách;
  (2) xem trước màn khoá, **chạm thẳng vào chữ để sửa**, chọn Gửi cho (có số khách) + Khi nào (Ngay · "10:00 sáng mai — giờ khách hay mở nhất" · Chọn giờ khác), Gửi thử, Gửi.
  Cảnh báo khi chữ có dạng SĐT / số dư / mật khẩu.
- Luật giữ NGẦM, không thành ô ngoài màn chính: giờ yên lặng 21–8, trần 2 tin ưu đãi / khách / ngày, không đẩy cho máy tắt "Ưu đãi". (Chỉnh trần / giờ yên lặng để ở Cài đặt chung, không trên màn này.)
- "Giờ khách hay mở nhất": đợt đầu = hằng số 10:00 (chưa có số liệu); khi có ≥ 200 lượt mở thì tính từ số liệu mở (giờ có tỉ lệ mở cao nhất 14 ngày gần nhất) — kế hoạch nói rõ.

## 2. Báo cáo "bao nhiêu khách bấm vào" — CÓ, không lộ ai bấm
- App gọi `POST /thong-bao/:id/cham` khi khách chạm tin (màn khoá hoặc hộp tin) — KHÔNG kèm danh tính; App nhớ trên máy đã báo tin này chưa → **mỗi máy đếm MỘT lần**
  (≈ số khách mở; một khách hai máy đếm 2). Kèm `nen_tang` (ios / android / web — App tự biết) để tách báo cáo. POS kiểm id tin có thật + giới hạn lượt theo IP như các cửa khách khác.
- "Đơn 24 giờ sau": đơn có dùng mã / chương trình gắn với tin trong 24 giờ sau lúc gửi (máy chủ tự đếm, không cần biết ai bấm). Tin không gắn mã → "—".
- Chính sách riêng tư bản 2 đã ghi "đếm số lần chạm không kèm danh tính" (chat iPhone).

## 3. "Sau này điều chỉnh và mở rộng dễ dàng" — LUẬT CẤU TRÚC (máy ghi vào kế hoạch, bài thử khoá)
1. **Loại tin = DỮ LIỆU, không phải code:** bảng mẫu tin (tên, biểu tượng, chữ mẫu có thẻ {…}, `mo` mặc định, nhóm khách mặc định, nhóm Ưu đãi / Tin quán). Thêm / sửa loại tin ở Cài đặt,
   không cần sửa code.
2. **Gợi ý + Tự động = DANH SÁCH LUẬT, mỗi luật MỘT tệp** `server/thong_bao/luat/<ten>.js` cùng một khuôn `{ ma, ten, loai: 'goi_y'|'tu_dong', timKhach(), dungTin(), moiBaoLau }`,
   một tệp chỉ mục đăng ký. Thêm luật mới = thêm một tệp + một dòng đăng ký; công tắc bật / tắt hiện tự động theo danh sách. Bài thử chạy MỌI luật đã đăng ký qua cùng bộ kiểm (không chép kiểm).
3. **Nhóm khách = danh sách hàm đặt tên** (`tat_ca`, `hang:<id>`, `moi_30`, `lau_chua_ghe:<n>`, `sinh_nhat_thang`) ở MỘT chỗ; màn đọc danh sách từ máy chủ — thêm nhóm không sửa màn.
4. **`mo` (chỗ mở trong App) = danh sách ở MỘT chỗ** (máy chủ + hợp đồng). App gặp `mo` lạ → mở Trang chủ (hợp đồng ghi rõ) → thêm chỗ mở mới không làm hỏng App cũ.
5. **Kênh gửi = một giao diện chung** (`gui(may, tin)` → kết quả chuẩn); hôm nay APNs + Web Push. Thêm Zalo OA / SMS sau này = thêm một mô-đun kênh, không đụng phần soạn / lịch / báo cáo.
6. **Mọi con số luật** (trần, giờ yên lặng, giữ hộp tin 30 ngày, nhịp kiểm lịch) là hằng số có tên / cài đặt MỘT chỗ.
7. **Số liệu tách 3 bảng:** tin · lượt gửi (theo máy, kết quả) · lượt mở (theo tin + nền tảng, không danh tính). Báo cáo TÍNH từ 3 bảng — thêm chỉ số mới không đổi cấu trúc.
8. Hợp đồng /api/kh: trường mới đều TUỲ CHỌN; App cũ bỏ qua trường lạ (đúng luật hợp đồng).
