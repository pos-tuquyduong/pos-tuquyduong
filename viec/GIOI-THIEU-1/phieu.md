# GIOI-THIEU-1 — Giới thiệu bạn bè qua App: voucher cho người được mời khi đăng ký, cho người giới thiệu khi đơn đầu của bạn hoàn tất

<!-- Phiếu do chat POS bàn 46 soạn 04.12.2026 (main eb5eab8c). Máy: Claude Code · OPUS. Việc TIỀN (voucher) → **Chờ duyệt kế hoạch**.
     Khung đã duyệt: claude/DUYET_TRUOC_10122026.md mục GIOI-THIEU-1 (chủ quán 03.12 14:40) + quyết định 10.11. Chủ quán 04.12 18:54 "mở hết phiên đi".
     CHAT ĐÃ ĐỌC: server/utils/voucherCode.js:37 `kiemMau`, :65 `phatVoucher(tx, mau, sdt, nguon, them)` (phát voucher từ MẪU — dùng lại, không viết đường phát mới);
     server/routes/kh/index.js:106 `/dang-nhap/xac-minh` → utils/maKhach.js:212 (hồ sơ tạo MỚI = đăng ký App lần đầu; VI-QUA-1 gọi `phatQua` đúng chỗ này — định nghĩa
     "khách mới thật" của VI-QUA-1 dùng lại, không định nghĩa lần hai); server/utils/khachMoi.js:39 `coDonChuaHuy`. App KH hỏi 04.12: ô "Mã giới thiệu" ở bước tạo tài khoản. -->

**Chờ duyệt kế hoạch** — viết `ke_hoach.md` rồi DỪNG. Trong khung → chat duyệt thay. Kế hoạch có mục **"Màn mới"** (Cài đặt + chỗ quầy xem) đủ để chat dựng mẫu HTML.

## Nghiệm thu
- A1 Cài đặt › Voucher › "Giới thiệu bạn bè": công tắc (mặc định TẮT); chọn MẪU voucher cho người được mời và MẪU cho người giới thiệu (mẫu sẵn có ở Cài đặt Voucher —
  mức thưởng, hạn do mẫu quyết); trần "N lần thưởng / người giới thiệu / tháng" mặc định **10**.
- A2 Mỗi khách có một mã giới thiệu riêng (sinh khi cần, không đoán được, không phải SĐT).
- B1 Đăng ký App lần đầu kèm `ma_gioi_thieu` hợp lệ + là "khách mới thật" (CÙNG vị từ VI-QUA-1) → ghi quan hệ + phát voucher người được mời (cùng giao dịch tạo hồ sơ).
  Mã sai / tự giới thiệu mình / khách cũ / công tắc tắt → vẫn đăng ký bình thường, KHÔNG thưởng (không chặn đăng ký — K5).
- B2 Đơn đầu tiên của người được mời HOÀN TẤT (đơn đã thu tiền thật, không huỷ / hoàn; định nghĩa "hoàn tất" ghi trong kế hoạch bằng tên cột / trạng thái thật) → phát voucher
  người giới thiệu, một lần, trong trần tháng (vượt trần → ghi nhưng không phát). Đơn đó huỷ / hoàn SAU khi đã phát → KHÔNG thu hồi (ghi Phát hiện nếu cần chủ quán quyết).
- B3 Quầy: hồ sơ khách hiện "Được giới thiệu bởi …" + số người đã giới thiệu — chỉ xem. Quầy KHÔNG nhập người giới thiệu.
- C1 /api/kh (BẢN HẸN — tên trường cố định): `/dang-nhap/xac-minh` thân nhận thêm `ma_gioi_thieu?` (chuỗi ≤ 16, bỏ qua nếu sai — không báo lỗi để không dò mã);
  `GET /toi` thêm `khach.gioi_thieu { ma, da_moi, da_thuong_thang, tran_thang, bat }` (`bat` false → App ẩn mục). Sửa HOP_DONG_API_KH.md, PHIEN_BAN **v34 tạm**.
- D1 Đối soát: dòng "Voucher giới thiệu đã phát / đã dùng" (số + tiền giảm thật khi dùng).
- E1 `cong_cu/thu_GIOITHIEU1.js` ĐỎ trên gốc: mời hợp lệ; mã sai / tự mời / khách cũ / tắt → không thưởng nhưng đăng ký vẫn xong; đơn đầu hoàn tất → thưởng 1 lần; đơn thứ hai
  không thưởng lại; trần tháng (N−1 / N / N+1); hai đơn đầu song song → một lần thưởng; đơn huỷ trước hoàn tất → chưa thưởng. Đột biến VS- + BV- + đối chứng. `npm test`, `--day-du`,
  `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- E2 Thử tay: Cài đặt bật + chọn 2 mẫu; xem mã giới thiệu của một khách ở hồ sơ quầy.

## KHÔNG làm
- Quầy không nhập người giới thiệu. Không thưởng bằng điểm hay tiền. Không đổi cách phát voucher đang có (gọi `phatVoucher`).

## Dừng hỏi khi
- "Đơn đầu hoàn tất" không xác định được bằng dữ liệu đang có.

## Phạm vi
- viec/GIOI-THIEU-1/**
- server/utils/gioiThieu.js
- server/nang_cap/055_gioi_thieu.js
- server/utils/maKhach.js
- server/utils/voucherCode.js
- server/routes/kh/**
- server/routes/orders.js
- server/utils/donApp.js
- server/routes/settings.js
- server/routes/customers.js
- server/routes/customers-v2.js
- server/utils/doiSoat.js
- server/utils/donThu.js
- server/database.js
- server/routes/backup.js
- client/src/pages/**
- client/src/components/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~300 dòng code + ~350 dòng thử.

## Đổi cấu trúc DB
có — bước **055** (chỉ THÊM).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Số bước 055.

## Chat POS bàn 46 duyệt kế hoạch (05.12.2026 08:40 — duyệt theo DUYET_TRUOC_10122026 + quyết định 10.11)
- Q1 đơn đầu = đơn có tiền thật > 0 (đơn 0 đồng / chỉ nạp / chỉ thẻ / chỉ gift card không tính). Q2 như đề xuất (không phát bù). Q3 chỉ chủ quán đổi; quản lý chỉ xem. Q4 thưởng khi tiền về; không thu hồi.
- DUYET_TRUOC_10122026.md nằm trong Project của chủ quán (không trong kho) — khung lấy từ phiếu là đúng.
- Phát hiện "bảng tạo ở nang_cap/ không bị phép sao lưu soi": ghi đúng; bảng mới của 055 PHẢI khai sao lưu (backup.js) — bài thử có ca canh.
- **GIAO DIỆN CHỜ MẪU:** làm máy chủ + bài thử + /api/kh trước; 4a / 4b / 4c chỉ code sau dòng `MẪU ĐÃ DUYỆT: GIOI-THIEU-1`.
