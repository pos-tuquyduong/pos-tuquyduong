# DOI-DIEM-1 — Đổi điểm lấy quà: thêm quà hiện vật, đổi ở quầy (khách nhập PIN), một cách đổi chung quầy + App, quà hết hạn hoàn điểm

<!-- Phiếu do chat POS bàn 45 soạn 03.12.2026 (main 883f2375). Máy: Claude Code · OPUS. Đụng ĐIỂM (LUAT §5) → "Chờ duyệt kế hoạch".
     Chủ quán chốt: 11.11 (QUYET_DINH_CHU_QUAN.md mục 11.11 "Đổi điểm (DOI-DIEM-1)"), duyệt mẫu 03.12 14:40 "DOI-DIEM-1 1a 2a 3a".
     CHAT ĐÃ ĐỌC (main 883f2375): server/routes/rewards.js (143 dòng — kho quà pos_reward_catalog: name, points_cost, discount_type/value,
     max_discount, valid_days; CHỈ có quà kiểu voucher); server/routes/loyalty.js:69–146 POST /api/pos/loyalty/redeem (authenticateServiceOrUser,
     body { phone, reward_id }, trừ điểm dòng 'redeem' + phatVoucher(…'doi_diem') trong MỘT giao dịch, kiểm số dư trong tx); database.js:406
     pos_reward_catalog; Settings.jsx thẻ 'rewards' (Kho quà) ~1440; utils/diemKhach.js:37–41 đọc quà đã đổi. /api/kh hiện KHÔNG có cửa đổi quà
     (grep redeem trong server/routes/kh = 0). -->

**Chờ duyệt kế hoạch:** viết `viec/DOI-DIEM-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Nghiệm thu
### A. Kho quà
- A1 Quà có LOẠI: `voucher` (như hôm nay) | `hien_vat` (ly, túi trà…). Quà hiện vật có ô "Còn N cái" — kho quà TỰ ĐẾM, đổi một lần trừ 1, hết (0) thì
  tự ẩn khỏi danh sách đổi; KHÔNG nối Kho nguyên liệu (chủ quán 1a). Quà cũ giữ nguyên = voucher.
- A2 Màn Quản lý › Điểm & quà › Kho quà: thêm cột Loại + Còn; quà hiện vật không có ô trị giá giảm.
### B. Đổi quà — MỘT hàm chung
- B1 Một hàm `doiQua` (utils) dùng cho quầy và App: trừ điểm + (voucher → phatVoucher như hôm nay | hiện vật → ghi phiếu quà hiện vật có mã, trạng
  thái chua_nhan → da_nhan) + trừ "còn" — TẤT CẢ trong MỘT giao dịch; điều kiện chặn đua (đủ điểm, còn quà) viết NGAY trong câu ghi, kiểm `changes`.
  POST /loyalty/redeem cũ gọi hàm này (không chép công thức).
- B2 Ở quầy: hồ sơ khách → nút "Đổi quà" → danh sách quà đủ điểm / chưa đủ (mờ) → bấm Đổi → **khách nhập PIN** (dùng lại PIN khách như trừ tài khoản)
  → báo xanh "Đã đổi … Còn X điểm". MỌI nhân viên được bấm (chủ quán 3a). Không giới hạn số lần đổi / ngày — chỉ giới hạn bởi điểm (chủ quán 2a).
- B3 Quà hiện vật: đổi ở QUẦY (khách nhập PIN). Voucher: đổi được ở App HOẶC quầy. App đổi quà hiện vật → không cho (403 rõ chữ) hoặc chỉ "giữ quà, nhận ở
  quầy" — kế hoạch chọn cách ĐƠN GIẢN nhất và nêu lý do.
- B4 Quà hiện vật đã đổi nhưng chưa nhận: hiện ở hồ sơ khách (quầy) + App (qua /api/kh) — có mã / QR để quầy quét (QUET-1 đã có) → bấm "Đã giao quà".
- B5 Quà hết hạn chưa dùng (voucher đổi bằng điểm chưa dùng, quà hiện vật chưa nhận quá hạn) → HOÀN điểm: dòng sổ điểm MỚI (chỉ thêm), chạy khi đọc
  (không cron — Render ngủ). Đơn đã dùng voucher rồi huỷ: theo luật VOUCHER-2 đang chạy (trả voucher, điểm đã đổi không hoàn) — KHÔNG đổi.
### C. App KH (bản hẹn)
- C1 Cửa /api/kh mới: danh sách kho quà (đủ / chưa đủ điểm), đổi quà voucher, xem quà đã đổi (kể cả hiện vật chờ nhận). Khách lấy từ token, KHÔNG từ thân.
  Đổi từ App cần PIN khách (như trừ tiền) — kế hoạch nêu.
- C2 Kế hoạch có mục **"Bản hẹn /api/kh"** (cửa, trường, mã lỗi tiếng Việt + `code`) để chat gửi App KH ngay khi duyệt (App KH làm KH-DOI-2 song song).
  Sửa HOP_DONG_API_KH.md + tăng PHIEN_BAN (số lúc gộp chat đánh lại) + nhật ký cuối file.
### D. Kiểm
- D1 Bài thử `cong_cu/thu_DOIDIEM1.js` ĐỎ trên gốc: đổi voucher / hiện vật ở quầy (PIN đúng / sai / thiếu), hết điểm, hết quà, bấm đôi (một lần), hai máy cùng
  đổi món quà còn 1 (một thành công), hoàn điểm khi hết hạn (đúng một lần), khách A đổi quà bằng token khách B → 403. K5: /loyalty/redeem cũ của App vẫn chạy.
- D2 Đột biến VS- + BV- mỗi chỗ vá + đối chứng (bỏ PIN, bỏ kiểm còn, ghi ngoài giao dịch, hoàn điểm hai lần…).
- D3 `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `node tu_chay/cong.js chay` ĐẠT.
- D4 Thử tay (chủ quán): (1) Quản lý › Điểm & quà › Kho quà → thêm "Ly sứ" loại quà hiện vật, 900 điểm, còn 2. (2) Khách có ≥ 900 điểm → Đổi quà → Ly sứ →
  khách nhập PIN → báo xanh, kho quà còn 1. (3) Hồ sơ khách thấy "Ly sứ — chờ nhận" → bấm Đã giao quà.

## Phạm vi
- viec/DOI-DIEM-1/**
- server/routes/rewards.js
- server/routes/loyalty.js
- server/routes/kh/**
- server/utils/**
- server/nang_cap/050_doi_diem.js
- server/database.js
- server/routes/backup.js
- client/src/pages/**
- client/src/components/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/thu_P26a.js   (chat bàn 45 04.12: file luật phải ghi đúng tên — A6; máy đã sửa theo Q2 chủ quán duyệt, eda87b47)
- kiem_tra_truoc_khi_giao.js
- cong_cu/gia_lap/bat_bien.js
- cong_cu/gia_lap/kich_ban.js
- server/routes/registrations.js

## Ngân sách
~350 dòng code + ~450 dòng thử. **Đơn giản nhất:** dùng lại phatVoucher, PIN khách, QUET-1; một bảng phiếu quà hiện vật; không cron.

## Đổi cấu trúc DB
có — bước **050** (cột loại + còn ở pos_reward_catalog; bảng phiếu quà hiện vật). Chỉ THÊM, tự sao lưu bảng cũ. Bảng mới vào BACKUP_TABLES.

## Thư viện mới
không

## Soát bảo mật
có (điểm, PIN, khách chỉ đổi của mình)

## Cấm
- KHÔNG đổi điểm trong phiên thanh toán (P3b vẫn bỏ). KHÔNG đổi điểm ra tiền / ví. KHÔNG đổi cách TÍCH điểm. KHÔNG thêm loại quà khác.
- KHÔNG gộp, KHÔNG đụng main. Số bước 050 đã chia sẵn — KHÔNG dùng số khác.

## Cách duyệt kế hoạch (chủ quán chốt 03.12 11:40 + 14:40)
Chủ quán đã DUYỆT TRƯỚC MỘT LẦN qua trang "Duyệt mẫu POS tới 10.12" (Artifact 5Tu2aEhuzHM5ajd5mYPdCL) + `claude/DUYET_TRUOC_10122026.md` (Project).
Kế hoạch máy nằm GỌN trong mục "Nghiệm thu" + "Cấm" của phiếu này → **chat POS duyệt thay** (commit `PHIEU: <MÃ> — chat duyet thay theo DUYET-MAU-0312`).
Kế hoạch có câu hỏi MỚI (chưa có trả lời trong phiếu / sổ quyết định) hoặc muốn làm THÊM ngoài Nghiệm thu → ghi `## Câu hỏi`, chat hỏi chủ quán.
Không làm quá: thứ gì không có trong Nghiệm thu thì KHÔNG làm, ghi `## Phát hiện`.

## Duyệt kế hoạch — 03.12.2026 17:20 (chat POS bàn 45 duyệt thay theo DUYET-MAU-0312 + chủ quán chốt 15:57/16:40 qua chat App KH)
- Duyệt `ke_hoach.md` @e9a8da52, với các câu trả lời:
- Q1 = CÓ hoàn điểm (voucher trở về ví vì huỷ đơn, sau đó hết hạn chưa dùng); lúc huỷ đơn vẫn không hoàn — đúng B5.
- Q2 = CÓ: đổi ở quầy (kể cả cửa cũ Customers.jsx → /loyalty/redeem gọi bằng tài khoản nhân viên) BẮT khách nhập PIN. Sửa 3 bài cũ theo LUAT §6.8 (hành vi đã duyệt đổi).
- Q3 = CÓ: quà hiện vật quá hạn chưa nhận, đã hoàn điểm → cộng lại 1 vào "Còn".
- Q4 = CÓ: thêm cong_cu/gia_lap/bat_bien.js + server/routes/registrations.js + cong_cu/gia_lap/kich_ban.js vào Phạm vi; sửa phép bất biến cho quà hiện vật + hoàn điểm.
- Q5 = CÓ: App hiện MÃ PHIẾU (chữ) cho quà "Chờ nhận"; quầy quét THẺ THÀNH VIÊN như hiện nay → hồ sơ → "Đã giao quà". KHÔNG làm quét mã phiếu.
- **ĐỔI theo chủ quán 15:57 (C1):** khách đổi VOUCHER trên App **KHÔNG cần PIN** — đã đăng nhập (token) là đủ; mã vào thẳng ví voucher. Ở QUẦY vẫn cần PIN (Q2).
  Quà hiện vật CHỈ đổi ở quầy (App gọi đổi hiện vật → 403 mã riêng, chữ "Quà này đổi tại quầy"). Sửa mục Bản hẹn trong ke_hoach.md cho khớp trước khi viết code.
