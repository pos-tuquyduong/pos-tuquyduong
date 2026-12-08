# CHONG-TRUNG-1 — Mã chống bấm hai lần cho mọi lệnh GHI TIỀN ở quầy (nạp / điều chỉnh ví, hoàn, đơn quầy…)

<!-- Phiếu do chat POS bàn 47 soạn 06.12.2026 19:05 (main 23454f9). Máy: Claude Code · OPUS. Việc TIỀN → **CHỜ DUYỆT KẾ HOẠCH**.
     Nguồn: HAN-CHO-1 Câu hỏi (06.12) — quầy nay báo "quá lâu" sau 20 s; lệnh ghi tiền mà kho chậm có thể ĐÃ ghi ở giây 21–30 → nhân viên bấm lại → ghi HAI lần
     (vd nạp ví hai lần). Chủ quán 18:59 chọn: HAN-CHO-1 làm lời "chưa biết đã ghi chưa" (A) + mở việc này (C) để chữa tận gốc. Mất mạng ở quán cũng gây đúng chuyện này.
     CHAT ĐÃ ĐỌC (main 23454f9): routes ghi tiền ở quầy — wallets.js:199 POST /topup, :228 POST /adjust, :332/:348 reconcile; orders.js:1520 POST / (taoDon), :1586 pay-debt (đã có
     409 DA_THU_ROI), :1960 DELETE /:id; refunds.js:113 POST /, :152 approve; packages.js:243 cancel gói. Đã có khuôn chống trùng ở App: kh/index.js `khoa_gui` (đơn App),
     doiQua.js `ma_bam` (đổi quà), donThu.js. KHUON_LOI K7 (12–14.11): "đường GHI tiền không được tự gửi lại nếu không có mã chống trùng (KET-NOI-1)". -->

**CHỜ DUYỆT KẾ HOẠCH** — máy lập `ke_hoach.md` rồi DỪNG.

## Nghiệm thu
- A1 **Bảng rà:** MỌI đường quầy ghi tiền / ví / điểm / gói / kho-đi-kèm-tiền (grep mọi router.post/put/delete trong server/routes + kho/duong*.js đụng pos_balance_transactions,
  pos_point_transactions, pos_orders, hoàn, gói, gift card, voucher phát tay…) — mỗi dòng: đường · đã có chống trùng chưa (cái gì) · bấm hai lần hôm nay ra sao (đo bằng giả lập).
- A2 **Một khuôn chung** (dùng lại khuôn `khoa_gui` đã chạy ở đơn App nếu hợp — một hàm ở `server/utils/`, không chép): quầy gửi mã ngẫu nhiên MỘT lần cho mỗi lần bấm (giữ nguyên khi
  gửi lại cùng thao tác); máy chủ ghi mã trong CÙNG giao dịch với lệnh ghi (khoá duy nhất); cùng mã lần hai → trả lại kết quả lần đầu (200, `trung: true`), KHÔNG ghi thêm.
  Mã cũ quá hạn (hằng có tên) dọn được. Quầy: `client/src/utils/api.js` gắn mã cho lời gọi ghi tiền (một chỗ), màn chỉ cần dùng hàm đó.
- A3 Áp cho mọi đường ở A1 chưa có chống trùng (kế hoạch nêu rõ danh sách, đường nào để sau + vì sao). Không đổi luật tiền / số tiền / quyền.
- A4 Bài thử ĐỎ trên gốc: mỗi đường — gửi hai lần cùng mã → MỘT dòng sổ, số dư đúng (so SỐ TÍNH TAY); khác mã → hai dòng (K5: bấm hai lần CÓ CHỦ Ý vẫn ghi hai lần); thiếu mã → như
  hôm nay (dữ liệu / màn cũ chưa gửi mã không bị chặn); đua hai yêu cầu cùng mã song song → một dòng. Đột biến VS/BV mỗi chỗ. `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`,
  `cong.js chay` ĐẠT. Đối soát: không lệch (A1 ghi rõ).
- A5 Thử tay (chủ quán): nạp ví 10.000đ cho khách thử, tắt mạng lúc bấm, bật lại bấm lại → chỉ nạp 1 lần.

## KHÔNG làm
- Không đổi hạn 20 s (HAN-CHO-1), không đổi cửa /api/kh (đã có khoa_gui), không đổi giao diện ngoài việc gắn mã.

## Phạm vi
- viec/CHONG-TRUNG-1/**
- server/utils/**
- server/routes/wallets.js
- server/routes/damages.js
- server/routes/backup.js
- server/routes/orders.js
- server/routes/refunds.js
- server/routes/packages.js
- server/routes/gift-card.js
- server/routes/kh/giftCard.js
- server/kho/duong.js
- server/nang_cap/07*_*.js
- server/database.js
- client/src/utils/api.js
- client/src/pages/**
- client/src/components/ViKhach.jsx
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~200 dòng code + ~400 dòng thử.

## Đổi cấu trúc DB
có thể (bảng mã chống trùng — bước nâng cấp 070 tạm, chat đánh lại lúc gộp)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không tự gửi lại lệnh ghi tiền ở quầy (K7).


## Chủ quán duyệt kế hoạch (08.12.2026 08:31, qua chat POS bàn 48)
"ok CHONG-TRUNG-1" — theo đề xuất của máy: Câu 1 **CÓ** (vá `server/routes/damages.js`, đã thêm vào Phạm vi) · Câu 2 **CÓ** (một dòng
`BACKUP_TABLES` trong `server/routes/backup.js`, đã thêm vào Phạm vi) · Câu 3 **ĐỂ SAU** (thu nợ một phần + `POST /orders` thẳng → ghi Phát hiện).
Chọn khuôn A (bảng `pos_chong_trung` + `server/utils/chongTrung.js`), bước nâng cấp **070** (đã hẹn). Chat đã ghép main f17fa62e vào nhánh.

## Chủ quán trả lời Câu 4 (08.12.2026 09:49, qua chat POS bàn 49)
"Câu 4: B" — khi máy chủ trả "trùng", màn hiện lời VÀNG: "Lệnh này ĐÃ ghi từ lần bấm trước — không ghi thêm. Số dư: …đ. Nếu khách muốn nạp
THÊM, bấm Nạp lần nữa." và quầy bỏ mã (lần bấm sau là lệnh mới). Áp cho mọi chỗ ghi tiền của việc này (nạp ví, điều chỉnh số dư, đền bù).
Không ngưỡng thời gian. Đã thêm `client/src/components/ViKhach.jsx` vào Phạm vi. Lời báo hết hạn chờ (HAN-CHO-1) giữ nguyên.

## Chủ quán trả lời Câu 5 (08.12.2026 11:56, qua chat POS bàn 49)
"cách A" — máy chủ coi "cùng thao tác (cùng đường + cùng nội dung), khác người bấm" là ĐÃ GHI → trả như lần bấm lại → quầy hiện ô vàng của Câu 4 (có số dư).
Sửa `server/utils/chongTrung.js` (bỏ so người khi nội dung trùng khớp) + ca thử + đột biến; ca X7 (khác nhân viên → 409) đổi thành "khác nhân viên → trùng, không ghi".
Làm cùng vòng sửa này 3 lỗi nhẹ của soát lần 3 (ca onDoi đỏ trên gốc, ke_hoach.md:98, câu sai trong trang_thai.md), rồi soát lại, soát bảo mật, cổng.

