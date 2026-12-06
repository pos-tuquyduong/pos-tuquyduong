# NGHI-LE-1 — Giờ mở cửa: nghỉ "từ ngày – đến ngày" (một dòng) + "ngày giờ đặc biệt" (mở muộn / đóng sớm) + báo trước N ngày trên App

<!-- Phiếu do chat POS bàn 45 soạn 03.12.2026 (main 883f2375). Máy: Claude Code · SONNET. Việc THƯỜNG → chạy thẳng tới hết.
     Chủ quán chốt: 02.12 07:54 (QUYET_DINH "Ngày nghỉ lễ / Tết"): máy chủ POS tự tính quán mở / nghỉ và trả theo DẠNG App đang đọc → App web + App iPhone
     đúng mà KHÔNG ra bản App mới; duyệt mẫu 03.12 14:40 "NGHI-LE-1 1a" + ý thêm "có thêm tuỳ chỉnh số ngày báo trước" (mặc định 3).
     CHAT ĐÃ ĐỌC: server/utils/gioHoatDong.js (hàm thuần; gio_hd_ngay_nghi JSON [{ ngay, ly_do }] :9; KHOA :14; docCaiDat :60; dangMo :105;
     traGioHoatDong :131 trả ngay_nghi lọc từ hôm nay); /api/kh/gio-hoat-dong (routes/kh/index.js:149). -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 `gio_hd_ngay_nghi` nhận thêm dòng `{ tu, den, ly_do }` (từ ngày – đến ngày, gồm cả hai đầu); dòng cũ `{ ngay, ly_do }` GIỮ nguyên nghĩa (dữ liệu cũ
  production). Kiểm: tu ≤ den, tối đa 60 ngày một dòng (hằng số có tên).
- A2 Khoá mới `gio_hd_ngay_dac_biet` JSON [{ ngay, mo, dong, ly_do }] — một ngày mở / đóng khác lịch tuần (mở muộn / đóng sớm). Ngày vừa nghỉ vừa đặc biệt
  → nghỉ thắng. dong < mo (qua nửa đêm) theo đúng luật lịch tuần.
- A3 dangMo / giờ mở lại / nhan_don tính đúng cả hai loại. **Dạng trả /api/kh/gio-hoat-dong GIỮ trường cũ** (App đang đọc) — kỳ nghỉ nhiều ngày trả về
  `ngay_nghi` bung thành từng ngày (hoặc cách khác giữ tương thích — kế hoạch nêu), thêm trường mới chỉ THÊM. Hợp đồng /api/kh + PHIEN_BAN nếu thêm trường.
- A4 Khoá `gio_hd_bao_truoc_ngay` (mặc định **3**, 0–30): /api/kh trả câu báo nghỉ sắp tới khi kỳ nghỉ bắt đầu trong N ngày ("Quán nghỉ Tết từ 28/01 đến
  03/02 — hẹn gặp lại!", chữ sửa được trong Cài đặt, `{tu}` `{den}` `{ly_do}`). App hiển thị — báo App KH bằng thư (chat gửi).
- A5 Màn Quản lý › Giờ mở cửa: thêm hai khối như mẫu duyệt (Từ ngày → Đến ngày + Lý do + Thêm; Ngày giờ đặc biệt: ngày + Mở + Đóng + Lý do) + ô "Báo trước
  (ngày)". Báo xanh / đỏ khi lưu (luật BAO). Vừa điện thoại / máy tính.
- A6 Quầy KHÔNG bị chặn ngoài giờ (giữ nguyên).
- A7 Bài thử `cong_cu/thu_NGHILE1.js` ĐỎ trên gốc: nghỉ từ–đến (đầu, giữa, cuối, ngày sau), qua nửa đêm, đặc biệt mở muộn (trước giờ đóng / sau), đặc biệt
  trùng nghỉ, báo trước đúng N (ngay trên / ngay dưới), dữ liệu cũ `{ngay}` vẫn đúng, không truyền N → 3. Bài thu_KHAPI2 / thu_GIOVN1 xanh. Đột biến.
  `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A8 Thử tay (chủ quán): (1) Quản lý › Giờ mở cửa → thêm nghỉ 3 ngày tuần sau → Lưu → báo xanh. (2) Mở App KH → (nếu trong N ngày) thấy dòng báo nghỉ.
  (3) Xoá dòng thử.

## Phạm vi
- viec/NGHI-LE-1/**
- server/utils/gioHoatDong.js
- server/routes/kh/**
- server/routes/settings.js
- server/database.js
- client/src/pages/**
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~150 dòng code + ~250 dòng thử.

## Đổi cấu trúc DB
không (khoá cài đặt mới seed ở database.js; số 053 để trống nếu không cần bước)

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG đổi lịch tuần, KHÔNG chặn quầy. KHÔNG xoá trường cũ ở /api/kh.
- KHÔNG gộp, KHÔNG đụng main.
