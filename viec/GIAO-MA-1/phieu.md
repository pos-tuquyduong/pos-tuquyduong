# GIAO-MA-1 — Kho mã giảm phí Ahamove: dán danh sách mã / một mã nhiều lượt, tự gắn khi tiền món ≥ ngưỡng, "cho khách / quán giữ"

<!-- Phiếu do chat POS bàn 45 soạn 03.12.2026 (main 883f2375). Máy: Claude Code · OPUS. Đụng TIỀN (phí giao) → "Chờ duyệt kế hoạch".
     Chủ quán chốt: 09.11 (QUYET_DINH "Mã khuyến mãi Ahamove", "Voucher ship"), 01–02.12 (GIAO-MA-1 SAU khai trương, cài trong Cài đặt › Giao hàng,
     tự gắn khi tiền món khách thật trả ≥ X), duyệt mẫu 03.12 14:40 "GIAO-MA-1 1a 2a" + ý thêm (chat đã giải thích: "cho khách" = khách trả phí giao
     ít đi đúng phần Ahamove giảm; "quán giữ" = khách trả đủ, quán trả Ahamove ít đi, Đối soát ghi riêng; danh sách mã dán ở Quản lý › Giao hàng).
     CHAT ĐÃ ĐỌC: server/utils/giaoHang.js (taoBaoPhi :141, goiXe :285, taoChuyenMoi :345, doiSoatGiao :618, docCaiDat :69); server/utils/ahamove.js
     (baoPhi :80, taoChuyen :94). Hiện KHÔNG có mã khuyến mãi Ahamove (grep promo_code / ma_giam trong giaoHang.js = 0). -->

**Chờ duyệt kế hoạch:** viết `viec/GIAO-MA-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`. **Chạy SAU GIAO-MA-TAI-1** (cùng file
giaoHang.js / ahamove.js) — ghép main mới nhất trước khi làm.

## Nghiệm thu
### A. Kho mã
- A1 Quản lý › Giao hàng › "Mã giảm phí Ahamove": công tắc bật / tắt; ngưỡng "tự gắn khi tiền món khách trả ≥" (mặc định **100.000đ**, sửa được — 1a);
  công tắc "Phần giảm của Ahamove: Cho khách / Quán giữ" (mặc định Cho khách).
- A2 Hai kiểu mã: (a) "Dán danh sách mã" — ô nhiều dòng, mỗi dòng một mã, mỗi mã dùng 1 lần, có hạn chung; (b) "Thêm mã nhiều lượt" — một mã + số lượt + hạn.
  Bảng hiện: mã / kiểu / còn / hạn. Nhắc "sắp hết" khi còn ≤ **5** mã hoặc lượt (2a) — dải vàng ở màn Giao hàng + Cài đặt.
- A3 Mã KHÔNG hiện đầy đủ cho nhân viên thường (che giữa) — chỉ chủ quán / quản lý thấy đủ. Mã là bí mật thương mại.
### B. Gắn mã
- B1 Đơn GIAO (không áp đơn tự đến lấy) có tiền món khách thật trả ≥ ngưỡng → máy tự chọn mã theo thứ tự (hết hạn trước dùng trước), GIỮ mã cho đơn đang
  thanh toán (không cho đơn khác lấy), thanh toán xong → mã thuộc đơn; huỷ trước khi gọi xe → nhả mã.
- B2 Gửi mã cho Ahamove lúc báo phí / gọi xe theo tài liệu Ahamove (kế hoạch ĐỌC tài liệu thật, ghi tên trường; không đọc được → `## Câu hỏi`).
  Ahamove báo mã hỏng → tự thử mã kế; hết mã → đơn chạy không mã như hôm nay.
- B3 Thứ tự trừ: mã Ahamove TRƯỚC rồi mới voucher ship (09.11). "Cho khách": dòng "Mã Ahamove −X" trên bill / màn quầy / App. "Quán giữ": khách trả đủ phí
  giao, không hiện dòng giảm cho khách; Đối soát ghi "quán được Ahamove giảm X".
- B4 Mã hỏng LÚC GỌI XE (đã thu tiền theo giá có mã) → khách không trả thêm, quán bù phần chênh, Đối soát ghi dòng "quán bù mã hỏng" (09.11).
### C. App KH (bản hẹn)
- C1 /api/kh báo phí trả thêm phần giảm (số tiền, null khi không có) để App hiện. Kế hoạch có mục **"Bản hẹn /api/kh"**; sửa HOP_DONG_API_KH.md + PHIEN_BAN.
### D. Kiểm
- D1 Bài thử `cong_cu/thu_GIAOMA1.js` ĐỎ trên gốc: ngưỡng ngay dưới / ngay trên / bằng; đơn tự lấy không gắn; hai đơn cùng lúc không lấy cùng mã dùng 1 lần;
  mã nhiều lượt trừ đúng lượt; mã hỏng → mã kế; hỏng lúc gọi xe → quán bù đúng số; cho khách / quán giữ ra đúng số khách trả + Đối soát; huỷ trả mã.
  K5: đơn giao KHÔNG có mã (kho trống / tắt) chạy y như hôm nay — mọi bài thu_GIAO* xanh.
- D2 Đột biến VS- + BV- mỗi chỗ vá + đối chứng. D3 `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- D4 Thử tay (chủ quán): (1) Quản lý › Giao hàng → Dán 2 mã thử → thấy "còn 2 mã". (2) Bán một đơn giao ≥ 100.000đ → màn xác nhận thấy dòng "Mã Ahamove −…".

## Phạm vi
- client/src/utils/hoaDon.js
- ban_mau_pos/**
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/thu/thu_voucher.js
- viec/GIAO-MA-1/**
- server/utils/giaoHang.js
- server/utils/ahamove.js
- server/utils/doiSoat.js
- server/routes/giao-hang.js
- server/routes/kh/**
- server/routes/settings.js
- server/nang_cap/051_ma_ahamove.js
- server/database.js
- server/routes/backup.js
- server/routes/orders.js
- server/utils/donApp.js
- server/utils/giuCho.js
- server/utils/donThu.js
- client/src/pages/**
- client/src/components/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~300 dòng code + ~400 dòng thử. **Đơn giản nhất:** một bảng mã, một hàm "chọn + giữ mã" dùng chung quầy / App.

## Đổi cấu trúc DB
có — bước **051** (bảng kho mã + cột mã / phần giảm trên chuyến giao). Chỉ THÊM. Bảng mới vào BACKUP_TABLES.

## Thư viện mới
không

## Soát bảo mật
có (mã là bí mật, tiền phí giao)

## Cấm
- KHÔNG đổi cách tính phí giao, voucher ship đang có, luồng địa chỉ (cách 2 vĩnh viễn). KHÔNG áp cho đơn tự đến lấy.
- KHÔNG gộp, KHÔNG đụng main. Số bước 051 đã chia sẵn.

## Cách duyệt kế hoạch (chủ quán chốt 03.12 11:40 + 14:40)
Chủ quán đã DUYỆT TRƯỚC MỘT LẦN qua trang "Duyệt mẫu POS tới 10.12" (Artifact 5Tu2aEhuzHM5ajd5mYPdCL) + `claude/DUYET_TRUOC_10122026.md` (Project).
Kế hoạch máy nằm GỌN trong mục "Nghiệm thu" + "Cấm" của phiếu này → **chat POS duyệt thay** (commit `PHIEU: <MÃ> — chat duyet thay theo DUYET-MAU-0312`).
Kế hoạch có câu hỏi MỚI (chưa có trả lời trong phiếu / sổ quyết định) hoặc muốn làm THÊM ngoài Nghiệm thu → ghi `## Câu hỏi`, chat hỏi chủ quán.
Không làm quá: thứ gì không có trong Nghiệm thu thì KHÔNG làm, ghi `## Phát hiện`.

## Trả lời chat POS bàn 46 (04.12.2026 18:40)
- **Câu 2:** GIAO-MA-TAI-1 ĐÃ GỘP (PR #142, 04.12). Chat đã ghép origin/main eb5eab8c vào nhánh này (commit ghép trước commit PHIEU này) — máy làm tiếp từ HEAD nhánh, đọc lại số dòng.
  Hợp đồng /api/kh trên main hiện là v32; ghi v33 tạm, chat đánh lại số lúc gộp (sau XOA-TK-1 / THONG-BAO-1 / WALLET-1 / DONG-Y-1 tối CN 06).
- **Câu 3:** thêm 4 file vào Phạm vi (ở trên): server/routes/orders.js, server/utils/donApp.js, server/utils/giuCho.js, server/utils/donThu.js — chỉ phần phục vụ B1 / B3 / C1 / dọn dữ liệu thử,
  KHÔNG đổi đường tiền khác. Màn "Giao hàng" (`/giao-hang`) nằm trong client/src/pages/** — đã có trong Phạm vi.
- **Câu 1 (chủ quán 18:36: mã có thể giảm cố định HOẶC %, dùng một lần HOẶC nhiều lượt — A2 đã có hai kiểu lượt):** làm A + B ghép, KHÔNG chờ chạy thử Ahamove:
  - Mỗi mã / lô mã khi thêm có kiểu giảm chủ quán khai: "giảm X đồng" hoặc "giảm Y %, tối đa Z đồng" (bắt buộc một trong hai; số nguyên đồng).
  - Báo phí: hỏi estimates KHÔNG mã và CÓ mã. Hai số khác nhau (phí có mã < phí không mã) → số giảm = chênh Ahamove báo (phương án A). Bằng nhau / phản hồi thiếu số →
    số giảm = số chủ quán khai tính trên phí gốc (phương án B). Ghi vào đơn nguồn số giảm (`ahamove` / `khai`) để Đối soát tách.
  - Gọi xe: ghi phí Ahamove thật của chuyến; lệch so với số đã giảm cho khách → khách KHÔNG trả thêm, quán bù, Đối soát dòng "quán bù mã" (B4). Mã bị Ahamove báo lỗi → mã kế (B2).
  - Ca thử phải có: chênh A > 0; A = 0 → B cố định; A = 0 → B % chạm trần Z và dưới trần; phí gốc < X (số giảm không vượt phí gốc, không âm); lệch lúc gọi xe.
  - Hành vi `promo_code` thật của Ahamove ghi CHƯA KIỂM; chủ quán thử tay trên tài khoản thật sau khi gộp.

## Chat POS bàn 46 trả lời vòng 05.12 (12:20)
- Thêm vào Phạm vi (ở trên): `client/src/utils/hoaDon.js` (dòng "Mã Ahamove −X" trên bill — chủ quán duyệt 05.12 sáng qua lời dán), `ban_mau_pos/**`.
  (`server/routes/hoaDon.js` không cần.)
- **Câu F — đồng ý đề xuất của máy:** báo phí `giam_ma_ahamove`, báo giá `giam[] { loai: "ma_ahamove", so_tien }` (đã có); `GET /don/:ma` thêm dòng `hoa_don[]` loai `ma_ahamove`;
  KHÔNG thêm mảng `giam[]` mới vào `POST /don` / `GET /don/:ma`. Chat POS đính chính thư App KH (`claude/DINH_CHINH_POS_GUI_APPKH_05122026.md`).
- **Bản mẫu:** chủ quán đã duyệt dòng "Mã Ahamove −X" trên bill → vòng sửa: thêm dòng đó vào `ban_mau_pos/` (bill mẫu: phí giao gốc → Mã Ahamove −X → Giảm phí giao),
  chạy `bash ban_mau_pos/chay_thu.sh` (số phép KHÔNG giảm, thêm phép cho dòng mới), ghi vào trang_thai; rồi `--day-du`, cổng, push, dừng.
