# NHATKY-CAIDAT-1 — Nhật ký thay đổi Cài đặt: ai · lúc nào · cũ → mới, xem ở một màn; màn tiền quan trọng có "Khôi phục giá trị cũ"

<!-- Phiếu chat POS bàn 49, 08.12.2026 18:10. Nguồn: TIEN_DO_POS.json NHATKY-CAIDAT-1 (thư App KH 11.11a mục 3; QUYET_DINH_CHU_QUAN.md:264–265 "cuối danh sách");
     chủ quán 17:47 lùi khai trương 10.12 để làm nốt → làm ngay. Đụng giá / tiền (khôi phục) → **CHỜ DUYỆT KẾ HOẠCH**. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy viết `ke_hoach.md`, trong đó **BẢNG KÊ MỌI CỬA GHI CÀI ĐẶT** (grep `router.put` / `router.post` ở routes cài đặt: settings.js, tiers.js, goi-nap.js,
gift-card.js /cai-dat + /menh-gia, quang-cao.js, in.js /tram, viec /cai-dat, users quyền, giá món / topping, voucher mẫu, giờ vàng, hoá đơn, App khách hàng, kho thiết lập…) — file:dòng,
màn nào, đụng tiền không; đề xuất cửa nào có "Khôi phục". DỪNG chờ duyệt.

## Nghiệm thu
- N1 MỘT hàm ghi nhật ký (server/utils/) gọi trong CÙNG giao dịch với lệnh ghi cài đặt: `ai` (tên đăng nhập + vai trò), `luc` (getNow), `man`, `khoa`, `cu`, `moi` (JSON gọn, KHÔNG ghi
  bí mật: khoá, PIN, mật khẩu, token → ghi "đã đổi" không giá trị). Chỉ ghi khi giá trị THẬT đổi. Bảng mới (bước nâng cấp chỉ THÊM), giữ 12 tháng (dọn theo khuôn dọn có sẵn nếu có).
- N2 Màn "Nhật ký Cài đặt" (Quản lý — chủ quán; quản lý xem được nếu có quyền mới `xem_nhat_ky_cai_dat`, mặc định tắt): lọc theo màn / người / ngày, mỗi dòng "Ai · lúc · Màn › Mục: cũ → mới".
- N3 "Khôi phục giá trị cũ" (chủ quán + PIN) chỉ cho các cửa kế hoạch liệt kê là tiền quan trọng (giá, giờ vàng, voucher mẫu, gói, hạng, quyền); khôi phục đi CHÍNH cửa ghi cũ (cùng kiểm,
  cùng nhật ký) — không ghi thẳng CSDL.
- N4 Bài thử ĐỎ trên gốc (phần tĩnh đỏ trên gốc): mỗi cửa ghi cài đặt trong bảng kê đều gọi hàm nhật ký (phép tĩnh quét route — ghi giới hạn "không theo hàm phụ", liệt kê hàm phụ — K4);
  ghi đúng cũ → mới; không đổi → không dòng; bí mật không lộ; khôi phục qua cửa cũ; không quyền → 403. Đột biến từng vế. `npm test`, build, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- N5 Thử tay: đổi giá một món → Quản lý › Nhật ký Cài đặt thấy dòng "giá 25.000 → 27.000" → Khôi phục → giá về 25.000, thêm một dòng.

## KHÔNG làm
- Không đổi hành vi các màn cài đặt. Không nhật ký đơn / tiền bán hàng (đã có sổ riêng).

## Phạm vi
- viec/NHATKY-CAIDAT-1/**
- server/routes/**
- server/utils/**
- server/viec/**
- server/kho/**
- server/database.js
- server/index.js
- server/nang_cap/07*_*.js
- server/nang_cap/chay.js
- client/src/pages/QuanLy/**
- client/src/pages/NhatKyCaiDat/**
- client/src/App.jsx
- client/src/utils/api.js
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js
- cong_cu/thu_NDAPI1.js
- cong_cu/thu_NHATKYCAIDAT1.js
- server/viec/duong.js
- server/viec/giaoViec.js
- cong_cu/thu_ANHMON1.js
- cong_cu/thu_ANHTHE1.js
- cong_cu/thu_KHOGON2.js
- cong_cu/thu_NHUCAU1.js
- cong_cu/thu_QUYENRA1.js
- cong_cu/thu_SAOLUU2.js
- server/kho/viec.js
- server/utils/danhSachQuyen.js
- cong_cu/thu_P26a.js
- server/nang_cap/082_nhat_ky_cai_dat.js

## Ngân sách
~350 dòng code + ~450 dòng thử.

## Đổi cấu trúc DB
có (chỉ THÊM; số bước kế tiếp lúc gộp).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa `server/routes/kh/**` (cửa App) ngoài việc gọi hàm nhật ký nếu có cửa cài đặt ở đó.

## Chủ quán trả lời kế hoạch (10.12.2026 16:10, trang duyệt 09.12 qua chat POS bàn 50) — ĐỒNG Ý TẤT CẢ ĐỀ XUẤT
- **Câu 1 — Ghi nhật ký những chỗ nào?:** ĐỒNG Ý đề xuất: Mọi chỗ cài đặt trong bảng kê (khoảng 470 dòng code).
- **Câu 2 — Chỗ nào có nút "Khôi phục"?:** ĐỒNG Ý đề xuất: 8 chỗ: giá món (2 nơi sửa), Giờ vàng, hạng thẻ, gói nạp tiền, mệnh giá gift card, mẫu voucher, phân quyền.
- **Câu 3 — Khôi phục Giờ vàng:** ĐỒNG Ý đề xuất: Khôi phục từng mục, đúng mục trong dòng nhật ký.
- Hạn gộp: cổng ĐẠT trước 18:00 11.12 (khai trương 12.12); không kịp thì dừng ở phần đã xong và báo, chat quyết gộp hay để sau.

## Chat ghép main (11.12.2026 13:05, chat POS bàn 50) — VIỆC CÒN LẠI cho máy
Chat đã ghép main (GIAO-VIEC-1, CAN-DUYET-2, THONG-BAO-POS-1, CHU-KHACH-1, TAM-DUNG-BH-1…) vào nhánh, giải xung đột (xem commit "Ghep main"), đánh lại bước
**076 → 082**. Bài chạy trên máy chat: ANHMON1 81/0 · ANHTHE1 187/0 · KHOGON2 95/0 · NHUCAU1 148/0 · QUYENRA1 77/0 · SAOLUU2 40/0. **Còn đỏ — máy sửa:**
1. `thu_NHATKYCAIDAT1.js` T1a: 4 cửa giao việc mới của main trong `server/viec/duong.js` (POST /giao, POST /giao/:id/xong, POST /giao/:id/kiem, DELETE /giao/:id/lap)
   chưa xếp loại → xếp "không phải Cài đặt" (giao việc là VIỆC, không phải cài đặt). Rà luôn cửa ghi Cài đặt MỚI khác của main (CHU-KHACH-1 "Chữ gửi khách",
   GIAO-VIEC-1 cài đặt nhắc, CAN-DUYET-2 Cài đặt việc) — cửa nào là Cài đặt thì ghi nhật ký như phiếu.
2. `thu_NDAPI1.js` 8 ca đỏ (I1b, I2 413 QUA_LON "Ảnh … quá 500 KB", K5f 500, D7…) — truy nguyên (K2): do ghép hay do nhật ký; sửa đúng chỗ.
Phạm vi thêm: cong_cu/thu_NDAPI1.js, server/viec/duong.js, server/viec/giaoViec.js (nếu cần), các file của CHU-KHACH-1 cần ghi nhật ký. Không đổi số bước 082.

## Chat trả lời câu hỏi A, B (11.12.2026 15:05, chat POS bàn 50)
- A ĐỒNG Ý: Phạm vi thêm đúng tên `cong_cu/thu_P26a.js` + `server/nang_cap/082_nhat_ky_cai_dat.js`. B ĐỒNG Ý (mốc cổng = đỉnh main). Câu 1–3 cũ: chủ quán đã đồng ý đề xuất 10.12.
