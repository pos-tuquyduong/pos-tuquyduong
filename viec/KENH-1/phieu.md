# KENH-1 — Bán theo kênh: nhập đơn GrabFood · ShopeeFood · beFood · Xanh SM Ngon ở màn Bán hàng (giá kênh, mã đơn sàn, giảm quán chịu, bill túi + bill nội bộ, đối soát và báo cáo tài chính từng sàn)

<!-- Phiếu do chat POS bàn 50 soạn 13.12.2026 14:45 (main 961212f3 sau #227). Việc TIỀN → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**.
     Luật gốc chủ quán chốt 01–02.11 (sổ QUYET_DINH_CHU_QUAN.md, đợt 01–02.11, mục "Bán theo kênh" / M5–M6). Demo đã duyệt 13.12 14:38:
     https://claude.ai/artifact/GGgcK8VyVjmt5yfH1icA2q (tab ① Bán hàng · ② Đơn & Đối soát · ③ Cài đặt › Kênh bán — chép HÀNH VI, không chép mã; số trong demo là giả).
     Đọc trước: ban_mau_pos/DAC_TA.md + ban_mau_pos.html (màn Bán hàng ĐÃ CHỐT — sửa bản mẫu TRƯỚC), client/src/pages/BanHang/**, server/routes/orders.js POST / (cổng
     phân quyền POS-AUTHZ-v1, server tự tra giá — CLAUDE.md §5.1), PUT /:id/cancel, server/utils/doiSoat.js, reports.js, in (hangDoiIn / mẫu hoá đơn HD-1), kho (trừ theo công thức). -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md` (lời thường + câu hỏi có đề xuất), push, DỪNG.

## Chủ quán trả lời demo 13.12.2026 14:38 (luật đã duyệt — không đổi)
1. **Kênh:** làm sẵn **GrabFood, ShopeeFood, beFood và Xanh SM Ngon** (chủ quán thêm "Green SM Food"); quán CHƯA có tài khoản sàn → mặc định TẮT, chủ quán bật
   trong Cài đặt › Kênh bán. Kênh tắt không hiện nút ở màn Bán hàng. Thêm / sửa kênh (tên, màu, tiền tố số bill) trong Cài đặt — không viết cứng danh sách kênh.
2. **Số %** (cộng vào giá, phí sàn, thuế sàn trừ): để số tạm, chủ quán tự sửa trong Cài đặt › Kênh bán (chỉ chủ quán; ghi Nhật ký Cài đặt — NHATKY-CAIDAT-1).
   Giá kênh = giá quầy × (1 + % cộng), làm tròn 1.000đ; món nào cần thì "Giá riêng" từng món từng kênh; nút In bảng giá kênh.
3. **Ai nhập đơn sàn:** mọi nhân viên đang được bán hàng (cùng quyền đơn quầy).
4. **Sửa giá từng dòng (✎) — chỉ đơn sàn:** ai nhập cũng sửa được; máy ghi tên người sửa + giá gốc kênh, dòng hiện "đã sửa". Đơn quầy KHÔNG sửa giá (giữ luật server tự tra giá
   cho đơn quầy; với đơn sàn, server nhận giá dòng đã sửa NHƯNG lưu kèm giá kênh tự tính + người sửa — kế hoạch nêu cách chặn dùng đường này để bán rẻ đơn quầy).
5. **Sàn huỷ đơn sau khi quán đã làm:** Huỷ với lý do "Sàn huỷ" — không hoàn tiền (sàn giữ tiền), trả kho nếu chưa pha, đơn không tính doanh thu.
6. **Đối soát tiền sàn chuyển về: theo TUẦN.** Gõ số sàn đã chuyển → so với "dự kiến về"; lệch quá 1.000đ tô đỏ.
7. **Điện thoại:** hàng chip chọn kênh riêng, ngay TRÊN ô "Tìm khách" (không chen vào hàng trên cùng đã chật).
8. **Đồng ý sửa bản vẽ màn Bán hàng** (`ban_mau_pos/`) để thêm hàng chọn kênh — sửa bản mẫu + bài thử bản mẫu TRƯỚC, `chay_thu.sh` số phép không giảm.
9. **Ghi chú chung:** cần **lịch sử / báo cáo tài chính tổng hợp từng sàn** để kiểm soát: theo ngày / tuần / tháng — số đơn, tổng giá kênh, giảm quán chịu,
   phí sàn, thuế sàn trừ, dự kiến về, sàn đã chuyển, lệch; lọc theo kênh; xuất Excel nếu màn Báo cáo hiện có xuất.

## Luật 01–02.11 giữ nguyên (đã chốt trước)
- Đơn kênh: mã đơn của sàn **BẮT BUỘC, không trùng** (chặn ở máy chủ, trong câu ghi — không chỉ ở giao diện); tên khách trên đơn tuỳ chọn; ô **"Giảm quán chịu"**
  (mã do sàn chịu thì bỏ qua). Không tích điểm, không giảm theo hạng, không trừ ví / gói / voucher, không gắn tài khoản khách. **Vẫn trừ kho** theo công thức;
  in phiếu pha chế + tem ly như đơn thường; sàn tự giao — KHÔNG gọi Ahamove. Không có nút thu tiền — "Đã thanh toán qua <sàn>"; bấm **In mới ghi đơn** (luật bản mẫu 1).
- In: **bill gắn túi** (mẫu hoá đơn chung HD-1, ô số bill có tiền tố kênh GF / SF / BE / XS… đóng khung góc phải, tổng theo giá kênh, "Đã thanh toán qua …",
  mã quà chào mừng + QR tuquyduong.com nếu đang có cơ chế đó) + **bill nội bộ "KHÔNG ĐƯA KHÁCH"** (tổng giá kênh, giảm quán chịu, phí, thuế, DỰ KIẾN VỀ) + phiếu pha chế
  + tem ly — qua Trạm in như đơn thường; lỗi máy in KHÔNG rollback đơn.
- Đơn sàn không vào doanh thu tiền mặt / chuyển khoản của két; Đối soát ngày tách dòng "Đơn sàn (sàn trả sau)".

## Nghiệm thu kỹ thuật
- Bảng / cột mới: bước nâng cấp kế tiếp (hiện 089), chỉ THÊM, sao lưu bảng cũ; bảng mới vào sao lưu Excel (BACKUP_TABLES) + khôi phục an toàn.
- Mọi lệnh ghi tiền / kho trong MỘT giao dịch; chống bấm hai lần (khuôn CHONG-TRUNG-1). Thời gian qua `getNow`.
- Đột biến VS- + BV- cho từng vế chặn (mã trùng, kênh tắt, sửa giá trên đơn quầy, đơn sàn có khách / điểm / ví); ca K5 đơn quầy y nguyên (giá, điểm, ví, hạng).
- `/soat-bao-mat`. Không đổi `/api/kh` (nếu phải đổi → hợp đồng v57 + thư App KH).
- Giao diện: 1–3 thao tác chủ quán thử trên iPhone + máy tính.

## Phạm vi
- viec/KENH-1/**
- server/**
- client/src/**
- client/dist/**
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/thu/thu_kenh.js
- ban_mau_pos/chay_thu.sh
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- tu_thu/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Kế hoạch tự ước lượng (lớn — có thể chia KENH-1a nhập đơn + in, KENH-1b đối soát + báo cáo; kế hoạch đề xuất).

## Đổi cấu trúc DB
có (chỉ THÊM — số bước kế tiếp lúc gộp)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không đổi đường tạo đơn quầy / App (ngoài nhánh kênh). Không gọi API thật của sàn (đợt sau).

## Chat POS bàn 51 duyệt kế hoạch (chủ quán trả lời 13.12.2026 15:30, ghi 16.12) — LUẬT, không hỏi lại
- Kế hoạch a58726d: ĐỒNG Ý. Q2–Q11 = theo ĐỀ XUẤT của máy (chủ quán chọn A cho cả 10 câu K2–K11).
- Q1 (demo 13.12): chat KHÔNG chép demo vào kho. Máy làm theo demo 01.11 + 9 câu chủ quán 14:38 + **sửa bản mẫu `ban_mau_pos/` TRƯỚC**,
  chạy `bash ban_mau_pos/chay_thu.sh` (số phép không giảm), push, ghi một dòng "chờ chủ quán xem bản mẫu" vào trang_thai.md rồi mới code màn quầy
  (không dừng chờ — chủ quán xem khi gộp; lệch thì sửa ở vòng sau).
- Q11: phiếu này làm **KENH-1a** (mục 2 kế hoạch). KENH-1b (báo cáo + đối soát tuần) là phiếu riêng sau khi 1a gộp.
- main đã đi tiếp (hiện f0a7bce, hợp đồng v57, bước nâng cấp kế tiếp 089) — ghép `origin/main` vào nhánh trước khi code; số hợp đồng chat đánh lại lúc gộp.
- Chủ quán đã lùi khai trương sang T2 21.12 → xong là gộp ngay khi cổng xanh.

