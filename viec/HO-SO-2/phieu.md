# HO-SO-2 — Hồ sơ khách đầy đủ: lưu kết quả trắc nghiệm (bản rút gọn, khi khách đồng ý), email, giới tính; thông tin xuất hoá đơn làm sẵn nhưng ẨN

<!-- Phiếu do chat POS bàn 45 soạn 03.12.2026 (main 883f2375). Máy: Claude Code · OPUS. Đụng DỮ LIỆU KHÁCH + bảo mật → "Chờ duyệt kế hoạch".
     Chủ quán chốt: 27.10 (QUYET_DINH "Trắc nghiệm thể trạng": lưu bản rút gọn — nhóm thể trạng, ngày — khi khách đồng ý; quán quản lý, theo dõi trong POS
     theo quyền; khách xoá được), 30.10 (hỏi chia sẻ ngay sau khi làm xong, trước khi hiện kết quả; đồng ý hay không vẫn hiện kết quả; dữ liệu gửi dạng tối ưu
     dung lượng, lưu trong hồ sơ khách, bấm vào khách thấy hết), duyệt mẫu 03.12 14:40 "HO-SO-2 1a 2a" + ý thêm "thông tin xuất hoá đơn tạm ẨN (có hạ tầng
     để sau bật), vì quán không thuộc diện phải xuất hoá đơn".
     CHAT ĐÃ ĐỌC: server/routes/kh/index.js:41 hoSo (sdt, ten, ngay_tao, xung_ho, dia_chi, ngay_sinh) · :224 GET /toi · :246 PUT /toi (ngày sinh chỉ khi trống);
     POS chưa có bảng trắc nghiệm, chưa có email / giới tính (grep trong server = 0). -->

**Chờ duyệt kế hoạch:** viết `viec/HO-SO-2/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Nghiệm thu
### A. Trắc nghiệm
- A1 Bảng lưu bản RÚT GỌN: thể chính, thể kèm (nếu có), ngày làm, phiên bản bộ câu — KHÔNG lưu từng câu trả lời. Một khách nhiều lần → giữ lịch sử ngắn
  (kế hoạch đề xuất số lần giữ, mặc định 5 gần nhất).
- A2 /api/kh: gửi kết quả (chỉ khi App báo khách đồng ý — thân có cờ đồng ý; thiếu cờ → 400), xem của mình, XOÁ của mình (xoá thật, ghi nhật ký không chứa nội dung).
  Khách lấy từ token. Ca "khách A đọc / xoá của B → 403".
- A3 Quầy: hồ sơ khách có khối "Thể trạng (App · ngày)". Chỉ ai có quyền MỚI **"Xem thể trạng"** (Ai được làm gì) mới thấy — mặc định chủ quán + quản lý (1a).
  Không có quyền → khối không hiện, máy chủ không trả trường.
### B. Hồ sơ
- B1 Email (kiểm dạng), giới tính (Nữ / Nam / Khác / Không nói) — khách tự sửa trên App (/api/kh PUT /toi), quầy xem + sửa theo quyền sửa khách đang có.
- B2 Thông tin xuất hoá đơn (tên đơn vị, mã số thuế, địa chỉ, email nhận) — **làm sẵn cột + cửa nhưng ẨN** (2a + ý thêm): công tắc Cài đặt "Hiện thông tin xuất
  hoá đơn" mặc định TẮT; tắt → App và quầy không hiện, /api/kh không trả / không nhận trường này (400 rõ chữ nếu gửi). Chỉ chủ quán bật.
- B3 Không trả ra ngoài dữ liệu khách khác; sao lưu có các cột / bảng mới; xuất Excel theo luật đang có.
### C. App KH (bản hẹn)
- C1 Kế hoạch có mục **"Bản hẹn /api/kh"** (KH-TN-1, KH-HOSO-1); sửa HOP_DONG_API_KH.md + PHIEN_BAN. Chính sách riêng tư (CHINH_SACH_RIENG_TU_v1) đã nêu dữ
  liệu trắc nghiệm? — kế hoạch đối chiếu; thiếu → `## Phát hiện` để chat báo App KH sửa văn bản (máy không sửa).
### D. Kiểm
- D1 Bài thử `cong_cu/thu_HOSO2.js` ĐỎ trên gốc: gửi không cờ đồng ý → 400; gửi / xem / xoá của mình; A↔B → 403; quầy không quyền → không thấy trường; email sai
  dạng → 400; xuất hoá đơn tắt → không nhận / không trả; bật → có. K5: PUT /toi cũ (tên, xưng hô, địa chỉ, ngày sinh) chạy như cũ — thu_KHAPI2, thu_KH1 xanh.
- D2 Đột biến + đối chứng. D3 `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- D4 Thử tay (chủ quán): (1) Ai được làm gì → thấy quyền "Xem thể trạng". (2) Mở hồ sơ một khách thử → khối Thể trạng (trống) + email, giới tính.

## Phạm vi
- viec/HO-SO-2/**
- server/routes/kh/**
- server/routes/customers.js
- server/routes/customers-v2.js
- server/routes/settings.js
- server/routes/users.js
- server/utils/**
- server/middleware/**
- server/nang_cap/062_ho_so.js
- server/database.js
- server/routes/backup.js
- client/src/pages/**
- client/src/components/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~250 dòng code + ~350 dòng thử.

## Đổi cấu trúc DB
có — bước **062** (bảng trắc nghiệm rút gọn; cột email, gioi_tinh, thông tin hoá đơn ở pos_customers). Chỉ THÊM.

## Thư viện mới
không

## Soát bảo mật
có (dữ liệu sức khoẻ khách — chỉ người có quyền, khách xoá được)

## Cấm
- KHÔNG lưu câu trả lời chi tiết. KHÔNG nối phần mềm hoá đơn điện tử. KHÔNG đổi ngày sinh (chỉ một lần, như hôm nay).
- KHÔNG gộp, KHÔNG đụng main. Số bước 062.

## Cách duyệt kế hoạch (chủ quán chốt 03.12 11:40 + 14:40)
Chủ quán đã DUYỆT TRƯỚC MỘT LẦN qua trang "Duyệt mẫu POS tới 10.12" (Artifact 5Tu2aEhuzHM5ajd5mYPdCL) + `claude/DUYET_TRUOC_10122026.md` (Project).
Kế hoạch máy nằm GỌN trong mục "Nghiệm thu" + "Cấm" của phiếu này → **chat POS duyệt thay** (commit `PHIEU: <MÃ> — chat duyet thay theo DUYET-MAU-0312`).
Kế hoạch có câu hỏi MỚI (chưa có trả lời trong phiếu / sổ quyết định) hoặc muốn làm THÊM ngoài Nghiệm thu → ghi `## Câu hỏi`, chat hỏi chủ quán.
Không làm quá: thứ gì không có trong Nghiệm thu thì KHÔNG làm, ghi `## Phát hiện`.

## Duyệt kế hoạch — 03.12.2026 17:20 (chat POS bàn 45 duyệt thay phần hồ sơ; phần trắc nghiệm THAY theo chủ quán 16:40)
- Phần hồ sơ (email, giới tính, thông tin xuất hoá đơn ẨN) trong `ke_hoach.md` @41f67e7e: DUYỆT cả 5 điểm (bảng riêng cho hoá đơn — đúng, an toàn hơn; 403;
  ai sửa được địa chỉ khách thì sửa được 3 ô; ~330 dòng chấp nhận). Giới tính: `nu` · `nam` · `khac` · `khong_noi` · null.
- **Phần A (trắc nghiệm) THAY HẲN — chủ quán chốt 16:40 (thư `YEU_CAU_APPKH_GUI_POS_03122026c.md` mục HO-SO-2): KHÔNG lưu kết quả cá nhân vào hồ sơ khách.**
  Bỏ: bảng trắc nghiệm theo khách, cửa gửi / xem / xoá của khách, khối "Thể trạng" ở hồ sơ, quyền "Xem thể trạng".
  Làm thay:
  - A1' Cửa `POST /api/kh/trac-nghiem/phan-hoi` **không cần token**, thân `{ the_chinh, the_kem: [] (≤ 2), phu_hop: "tren_80" | "duoi_80", phien_ban_bo_cau_hoi }`;
    mã thể dùng bộ mã chung đã chốt 31.10 (kiểm danh sách trắng, sai → 400 `code`). KHÔNG nhận / KHÔNG lưu SĐT, token, IP. Chặn lạm dụng theo IP thật (ipKhach — một chỗ,
    giới hạn trong bộ nhớ, ví dụ 20 lần / giờ / IP → 429 `code`).
  - A2' Lưu dạng ĐẾM (không lưu từng lượt có giờ chính xác): theo (thể chính, phiên bản bộ câu, ngày) cộng số lượt "trên 80" / "dưới 80"; thể kèm đếm riêng.
  - A3' Quầy: Quản lý › "Trắc nghiệm thể trạng" — bảng theo từng thể: tổng lượt, % "Trên 80%", lọc theo phiên bản bộ câu + khoảng ngày. Quyền: chủ quán + quản lý
    (quyền mới "Xem thống kê trắc nghiệm" trong Ai được làm gì).
  - A4' Bản hẹn /api/kh sửa theo cửa mới. App KH để TẮT tới Chính sách bản 2 (~12.12) — POS cứ gộp cửa theo lịch.
  Máy sửa `ke_hoach.md` mục trắc nghiệm theo đúng A1'–A4' (ca thử + đột biến tương ứng: thân sai, mã thể lạ, quá giới hạn IP, không lưu IP / SĐT), rồi **LÀM LUÔN,
  không dừng chờ duyệt lại** — chỉ dừng nếu gặp câu hỏi mới.

## Sửa duyệt — 03.12.2026 18:10 (chủ quán chốt 17:50, thư `YEU_CAU_APPKH_GUI_POS_03122026d.md`): BỎ HẲN PHẦN TRẮC NGHIỆM
- Chủ quán chọn KHÔNG gửi gì về quán, kể cả ẩn danh → **BỎ A1'–A4'** (cửa `POST /api/kh/trac-nghiem/phan-hoi`, bảng đếm, màn thống kê, quyền "Xem thống kê
  trắc nghiệm") và bỏ mọi thứ trắc nghiệm ở Nghiệm thu A. Việc này CHỈ còn phần hồ sơ: `email`, `gioi_tinh`, thông tin xuất hoá đơn ẨN (bảng riêng, công tắc TẮT) —
  đúng bản hẹn đã gửi App KH 17:40.
- Đã viết phần trắc nghiệm thì GỠ trước khi xong (không để code chết, không để bước nâng cấp tạo bảng trắc nghiệm). Bước 062 chỉ còn phần hồ sơ / hoá đơn.
- Sửa `ke_hoach.md` + bản hẹn trong kế hoạch cho khớp, ca thử và đột biến của phần trắc nghiệm bỏ theo. Làm tiếp không dừng chờ duyệt.
