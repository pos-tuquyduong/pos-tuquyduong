# CHU-KHACH-1 đợt 1 — Mọi chữ POS gửi / in cho KHÁCH đọc nằm trong Cài đặt (có xem trước), không còn viết cứng trong code

<!-- Phiếu chat POS bàn 49, 08.12.2026 18:15. Nguồn: TIEN_DO_POS.json CHU-KHACH-1 (thư App KH 11.11a mục 3; QUYET_DINH_CHU_QUAN.md:264 "màn nhân viên POS KHÔNG mở sửa chữ; chữ gửi tới
     khách vào Cài đặt POS"); bảng tiến độ "quyền cho quản lý". Chủ quán 17:47 lùi khai trương 10.12 để làm nốt → làm ngay.
     Việc THƯỜNG (chữ hiển thị, không đổi tiền / dữ liệu khách) → máy viết `ke_hoach.md` NGẮN (BẢNG KÊ chữ còn viết cứng) rồi LÀM TIẾP không dừng.
     ĐỢT 1 = chỉ phía POS (hoá đơn, tem ly, phiếu in, nội dung chuyển khoản QR, lời mời đánh giá Google, câu mô tả voucher / chương trình hiện trên màn khách, tin "đơn sẵn sàng").
     ĐỢT 2 (KHÔNG làm ở đây) = câu POS trả App đọc nguyên văn → đổi thành MÃ, App lấy chữ từ danh mục App — cần hợp đồng /api/kh + App KH, làm sau. -->

## Nghiệm thu
- K1 Kế hoạch: BẢNG KÊ mọi chữ khách đọc mà POS đang viết cứng (file:dòng, chữ hiện tại, khách thấy ở đâu); chữ đã có ô sửa (vd IN-CHU-1 "Đầu bill / Cuối bill", Thông tin quán) ghi "đã có".
- K2 Màn **Cài đặt › Chữ gửi khách**: mỗi chữ một ô, nhóm theo nơi khách thấy (Hoá đơn · Tem ly · Chuyển khoản · Màn khách · Thông báo · Đánh giá Google), có **xem trước** (dùng đúng
  hàm dựng thật: tờ in / màn khách / tin), nút "Về chữ mặc định". Chữ có biến (tên khách, mã đơn, số tiền) dùng thẻ `{ten}` … danh sách trắng, máy chủ kiểm thẻ lạ → 400.
- K3 Giá trị mặc định = ĐÚNG chữ đang chạy hôm nay (không đổi gì khi chưa ai sửa — ca thử so bằng). Độ dài tối đa từng ô (vừa tờ in 58 / 80 mm). Nội dung chuyển khoản QR: giữ luật ngân hàng
  (không dấu, ký tự cho phép, độ dài) — máy chủ chặn chữ sai luật.
- K4 Quyền mới `sua_chu_khach` (nhóm "App khách hàng" hoặc nhóm phù hợp — danhSachQuyen.js), quản lý mặc định TẮT; chủ quán luôn được. Nhật ký đổi: nếu NHATKY-CAIDAT-1 đã gộp thì gọi hàm nhật ký,
  chưa thì để chú thích hẹn.
- K5 Bài thử ĐỎ trên gốc (phần TĨNH đỏ trên gốc — cổng GitHub không Chromium): mỗi chữ trong bảng kê đọc từ cài đặt (không còn chuỗi cứng ở chỗ dựng); mặc định = chữ cũ (so bằng);
  thẻ lạ / quá dài / chữ CK sai luật → 400; không quyền → 403; xem trước dùng hàm thật. Đột biến từng vế. `npm test`, build, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
  Đụng màn Bán hàng / In / màn khách → đọc `ban_mau_pos/DAC_TA.md`; nếu phải đổi bản mẫu thì DỪNG hỏi (bản mẫu cần chủ quán duyệt) — đợt này chỉ đổi NGUỒN chữ, không đổi giao diện.
- K6 Thử tay: Cài đặt › Chữ gửi khách → sửa "Cảm ơn quý khách" cuối hoá đơn → xem trước thấy chữ mới → In thử bill ra chữ mới → "Về chữ mặc định".

## KHÔNG làm
- Không đổi /api/kh (đợt 2). Không đổi giao diện màn khách / bản mẫu. Không đổi tiền.

## Phạm vi
- viec/CHU-KHACH-1/**
- server/routes/**
- server/utils/**
- server/database.js
- server/nang_cap/07*_*.js
- server/nang_cap/chay.js
- client/src/pages/CaiDat/**
- client/src/pages/Settings.jsx
- client/src/utils/**
- client/src/components/**
- client/dist/**
- tram_in/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~300 dòng code + ~400 dòng thử.

## Đổi cấu trúc DB
có thể (chỉ THÊM — hoặc dùng bảng cài đặt có sẵn; kế hoạch chọn cách đơn giản hơn).

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. KHÔNG sửa `server/routes/kh/**` (đợt 2).
