# VI-QUA-1 — Quà chào mừng trong ví: tiền tặng MỘT lần khi mở tài khoản lần đầu, có hạn, trừ TRƯỚC, đối soát riêng

<!-- Phiếu do chat POS bàn 45 soạn 03.12.2026 (main 883f2375). Máy: Claude Code · OPUS. Việc TIỀN / VÍ (LUAT §5) → "Chờ duyệt kế hoạch".
     Chủ quán chốt: 01–02.11 (QUYET_DINH "Ví": HAI loại tiền tặng tách hẳn — THƯỞNG NẠP không hạn gộp số dư, QUÀ CHÀO MỪNG mã mở tài khoản lần đầu, một lần,
     CÓ hạn, đếm ngược; không điều kiện đơn tối thiểu; trừ quà chào mừng trước; báo cáo 3 ô), 02.11 (Ví App: ô Số dư = tổng dùng được + dòng nhỏ Quà chào
     mừng), 03.12 14:04 "Quà chào mừng nên làm đủ", duyệt mẫu 03.12 14:40 "VI-QUA-1 1a 2a 3a 4c".
     CHAT ĐÃ ĐỌC: server/utils/viKhach.js (ví HAI ngăn: tiền nạp + `thuong`; thuongKhiTru / thuongKhiHoan; mọi lối ghi ví qua ghiVi — routes/wallets.js:79);
     database.js:346 pos_wallets; utils/doiSoat.js:200–201 (thuong_nap_da_dung, giu_ho tien_nap / thuong_nap); routes/settings.js:181 signup_mau_voucher_id
     ("Quà khách mới" voucher — GIỮ, bật / tắt riêng); utils/khachMoi.js taoKhach (MỘT hàm tạo khách mọi đường). -->

**Chờ duyệt kế hoạch:** viết `viec/VI-QUA-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Nghiệm thu
### A. Cài đặt
- A1 Quản lý › Điểm & quà › "Quà chào mừng": bật / tắt, số tiền, số ngày dùng. **Mặc định TRỐNG + TẮT** (4c) — chưa nhập số thì không bật được. Chỉ chủ quán đổi.
- A2 Ai nhận (1a): **khách mới THẬT đăng ký App lần đầu** — cùng luật "khách mới thật" đang chạy cho mã bill khách mới (VOUCHER-2 Q9/Q18: SĐT chưa có đơn
  nào trước, không tính đơn huỷ; hồ sơ tạo mới). GỌI hàm chung đang có, không chép điều kiện. Mỗi SĐT tối đa MỘT lần, kể cả xoá tài khoản rồi đăng ký lại
  (XOA-TK-1 Q10 — kế hoạch nêu cách nhớ SĐT đã nhận mà không giữ dữ liệu cá nhân trái chính sách).
### B. Ví
- B1 Ngăn thứ ba "quà chào mừng" trong ví: số tiền + hạn (giờ VN, getNow). Số dư hiển thị = dùng được (tiền nạp + thưởng + quà còn hạn); quà hết hạn tự bớt
  khi đọc (không cron), ghi dòng sổ ví "Quà chào mừng hết hạn" (chỉ THÊM).
- B2 Trả đơn bằng ví: trừ quà chào mừng TRƯỚC, rồi tới tiền nạp / thưởng theo luật đang chạy (thuongKhiTru). Mọi lối ghi ví vẫn qua ghiVi — thêm phần chia ngăn
  quà ở MỘT chỗ.
- B3 Quà chào mừng KHÔNG dùng để mua: thẻ hạng, nạp tiền, gift card (thẻ quà), gói trả trước (luật 10.11 / 14.11 — dùng lại kiểm "tiền thật" đang có).
- B4 Đơn đã dùng quà chào mừng bị huỷ / hoàn (2a): trả phần quà lại ví NẾU còn hạn; hết hạn thì thôi. Theo tỷ lệ như thuongKhiHoan — kế hoạch nêu công thức,
  ca có bộ số ra phân số lẻ so với SỐ TÍNH TAY (KHUON_LOI 11.11).
- B5 Điểm (3a): phần trả bằng quà chào mừng KHÔNG tích điểm (điểm chỉ trên tiền khách trả thật — DIEM-THAT-1).
- B6 Không đổi ra tiền mặt; khách xoá tài khoản → quà mất (không hoàn).
### C. Đối soát + báo cáo
- C1 Báo cáo 3 ô: thêm dòng "Quà chào mừng đã dùng" (như thưởng nạp) — không tính doanh thu thật; "giữ hộ khách" có dòng "quà chào mừng còn hạn".
  Đối soát ngày / tuần / tháng khớp sổ ví (LUAT §5 quy tắc đối soát).
### D. App KH (bản hẹn)
- D1 /api/kh/vi trả thêm `qua_chao_mung: { so_tien, het_han } | null`; thanh toán App trừ quà trước như quầy (cùng hàm). Kế hoạch có mục **"Bản hẹn /api/kh"**;
  sửa HOP_DONG_API_KH.md + PHIEN_BAN.
### E. Kiểm
- E1 Bài thử `cong_cu/thu_VIQUA1.js` ĐỎ trên gốc: nhận đúng một lần (đăng ký đôi cùng lúc → một), khách cũ không nhận, tắt / trống không phát, trừ trước,
  hết hạn (ngay trước / ngay sau), huỷ còn hạn / hết hạn, không mua thẻ / nạp / gift card / gói bằng quà, không tích điểm phần quà, đối soát khớp. K5: ví
  không có quà chạy y như hôm nay (thu_NAP1, thu_P26c, thu_VIME1… xanh). Bất biến tiền (cong_cu/gia_lap/bat_bien.js) thêm ngăn quà.
- E2 Đột biến VS- + BV- mỗi chỗ vá + đối chứng. E3 `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- E4 Thử tay (chủ quán): (1) Quản lý › Điểm & quà › Quà chào mừng → nhập 30.000đ · 14 ngày → Bật. (2) Đăng ký App bằng SĐT mới → ví thấy "Quà chào mừng 30.000đ
  · còn 14 ngày". (3) Mua một món ở quầy bằng ví khách đó → quà trừ trước.

## Phạm vi
- viec/VI-QUA-1/**
- server/utils/**
- server/routes/wallets.js
- server/routes/orders.js
- server/routes/thanh-toan.js
- server/routes/refunds.js
- server/routes/settings.js
- server/routes/reports.js
- server/routes/kh/**
- server/nang_cap/061_qua_chao_mung.js
- server/database.js
- server/routes/backup.js
- client/src/pages/**
- client/src/components/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- cong_cu/gia_lap/bat_bien.js   (chat bàn 45 04.12: file luật ghi đúng tên — A6; E1 phiếu: bất biến tiền thêm ngăn quà)
- cong_cu/gia_lap/kich_ban.js   (chat bàn 45 04.12: file luật ghi đúng tên — A6)
- kiem_tra_truoc_khi_giao.js
- server/routes/signup-codes.js

## Ngân sách
~350 dòng code + ~500 dòng thử. **Đơn giản nhất:** thêm MỘT ngăn vào ví đang có (như `thuong`), chia ngăn ở MỘT chỗ trong ghiVi.

## Đổi cấu trúc DB
có — bước **061** (cột quà + hạn ở ví hoặc bảng nhỏ; dấu SĐT đã nhận). Chỉ THÊM, tự sao lưu. Bảng / cột mới vào sao lưu.

## Thư viện mới
không

## Soát bảo mật
có (tiền, chặn nhận nhiều lần)

## Cấm
- KHÔNG đổi luật thưởng nạp, "Quà khách mới" (voucher), cách tính điểm, giá. KHÔNG cron.
- KHÔNG gộp, KHÔNG đụng main. Số bước 061 (chia sẵn — thêm vào bảng số của kế hoạch chung).

## Cách duyệt kế hoạch (chủ quán chốt 03.12 11:40 + 14:40)
Chủ quán đã DUYỆT TRƯỚC MỘT LẦN qua trang "Duyệt mẫu POS tới 10.12" (Artifact 5Tu2aEhuzHM5ajd5mYPdCL) + `claude/DUYET_TRUOC_10122026.md` (Project).
Kế hoạch máy nằm GỌN trong mục "Nghiệm thu" + "Cấm" của phiếu này → **chat POS duyệt thay** (commit `PHIEU: <MÃ> — chat duyet thay theo DUYET-MAU-0312`).
Kế hoạch có câu hỏi MỚI (chưa có trả lời trong phiếu / sổ quyết định) hoặc muốn làm THÊM ngoài Nghiệm thu → ghi `## Câu hỏi`, chat hỏi chủ quán.
Không làm quá: thứ gì không có trong Nghiệm thu thì KHÔNG làm, ghi `## Phát hiện`.

## Duyệt kế hoạch — 03.12.2026 17:20 (chat POS bàn 45 duyệt thay theo DUYET-MAU-0312)
- Duyệt `ke_hoach.md` @faf0d978 đúng như viết.
- Q1 = CÓ: thêm server/routes/signup-codes.js vào Phạm vi, tách luật "khách mới thật" thành MỘT hàm chung cho hai bên dùng, hành vi cũ không đổi (bài cũ xanh).
- Q2 = CÓ: nhận điểm qua mã bill không cộng điểm trên phần trả bằng quà (cùng hàm điểm thật).
- Q4 = CHẤP NHẬN ca hiếm (đổi khoá → người đã xoá tài khoản nhận lại quà một lần), ghi theo dõi — cùng kiểu XOA-TK-1 Q10 chủ quán đã chấp nhận 02.12.
