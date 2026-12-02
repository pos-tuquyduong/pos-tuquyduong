# DONG-Y-1 — Ghi lại khách đồng ý Chính sách riêng tư khi đăng ký App (NĐ 356/2025): một bảng chỉ thêm dòng + 2 trường + 1 cửa

<!-- Phiếu do chat POS soạn 02.12.2026 18:40 (bàn 45, main 9d63f722). Máy: Claude Code · OPUS. Dữ liệu khách + đổi cửa /api/kh → "Chờ duyệt kế hoạch".
     NHÁNH RIÊNG — KHÔNG gộp trước tối CN 06.12 (đóng băng /api/kh tuần khai trương); gộp SAU XOA-TK-1 → THONG-BAO-1 → WALLET-1. App iPhone nộp Apple 07.12.
     NGUỒN: thư App iPhone `claude/YEU_CAU_IOS_GUI_APPKH_POS_02122026.md` mục 1 · thư App KH `claude/YEU_CAU_APPKH_GUI_POS_02122026.md` · thư POS
     `claude/TRA_LOI_POS_02122026c.md` (BẢNG TÊN CHỐT — làm đúng tên, trường, mã lỗi ở đó) + `TRA_LOI_POS_02122026b.md` mục 1.
     CHỦ QUÁN ĐÃ CHỐT 02.12 17:27 ("đồng ý"): (1) không ghi đồng ý ở quầy — khách quầy tạo hộ = null, App hỏi lần đầu mở; (2) xoá tài khoản GIỮ dòng đồng ý
     (chỉ id khách); (3) nguyên văn chính sách App KH giữ, POS chỉ lưu số phiên bản.
     CHAT ĐÃ ĐỌC (main 9d63f722): tạo khách App = `xacMinhMa` (server/utils/maKhach.js:173–226): bước 3 kiểm xưng hô / địa chỉ cho SĐT chưa là khách TRƯỚC khi tốn
     lượt thử; bước 5 tạo khách trong MỘT giao dịch (taoKhach). Cửa: server/routes/kh/index.js:97–110 (xac-minh), 224–243 (GET /toi), hoSo dòng 41. Mã lỗi:
     server/routes/kh/loi.js (YEU_CAU_KHONG_HOP_LE có sẵn). Hợp đồng HOP_DONG_API_KH.md PHIEN_BAN 26. Sao lưu: backup.js BACKUP_TABLES (dòng 58) + phép
     "đủ bảng" thu_SAOLUU2.js D2c (backup.js:166).
     SỐ BƯỚC NÂNG CẤP: dùng ĐÚNG `server/nang_cap/048_dong_y_chinh_sach.js`. Main có 044_am_thanh; các nhánh chờ gộp giữ 045 (BAO-MAT-POS-1), 046 (XOA-TK-1),
     047 (THONG-BAO-1) — số bước là khoá pos_nang_cap, trùng số thì bước sau bị BỎ QUA IM LẶNG (vụ BAO-MAT-POS-1 02.12). Khoảng trống 045–047 trên nhánh này là đúng. -->

**Chờ duyệt kế hoạch:** viết `viec/DONG-Y-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Mục tiêu
Quán chứng minh được khách đã đồng ý Chính sách riêng tư (bản số mấy, lúc nào) — đủ để trang chính sách nộp Apple 07.12 nói đúng sự thật. Không đổi luồng đăng nhập
của khách cũ, không đụng tiền, không thêm nút ở quầy.

## Nghiệm thu
### A. Lưu
- A1 Bảng mới (bước 048, chỉ THÊM) `pos_kh_dong_y`: id, khach_id, phien_ban INTEGER, luc (getNow, giờ VN không hậu tố), nguon ('dang_ky' | 'dang_nhap' | 'cua_dong_y').
  Chỉ INSERT — không UPDATE / DELETE ở bất kỳ đâu (ca thử quét code). Không cột SĐT / tên. Chỉ mục theo khach_id.
- A2 MỘT hàm đọc "số lớn nhất đã đồng ý" và MỘT hàm ghi (file mới `server/utils/dongY.js` hoặc tên kế hoạch chọn) — ba cửa dưới gọi chung.
### B. Cửa — đúng bảng tên trong TRA_LOI_POS_02122026c.md
- B1 `POST /dang-nhap/xac-minh` nhận `dong_y_chinh_sach` (số nguyên 1–9999, TUỲ CHỌN). SĐT chưa là khách + gửi sai kiểu / ngoài khoảng → 400 `YEU_CAU_KHONG_HOP_LE`,
  kiểm cùng chỗ với XUNG_HO_SAI (chưa tốn lượt, chưa tạo khách). Đúng → ghi dòng `dang_ky` TRONG CÙNG giao dịch tạo khách. Khách cũ: đúng → ghi `dang_nhap` (cùng
  giao dịch chiếm mã); sai → bỏ qua. Thiếu trường → không ghi gì, tạo / đăng nhập như hôm nay. Trường lạ khác vẫn bỏ qua.
- B2 `GET /toi` → `khach.dong_y_phien_ban`: số | null. Không thêm vào `hoSo` (hai cửa đăng nhập không đổi trả ra).
- B3 `POST /toi/dong-y` (token khách; khách lấy từ token, KHÔNG từ thân) `{ phien_ban }` → `{ success: true, dong_y_phien_ban }`. Lớn hơn số đang lưu → ghi
  `cua_dong_y`; bằng / nhỏ hơn → không ghi, trả số đang lưu; sai kiểu → 400 `YEU_CAU_KHONG_HOP_LE`. Ghi có điều kiện ngay trong câu INSERT … SELECT … WHERE
  (hai lần gửi song song cùng số → MỘT dòng).
- B4 Hợp đồng `HOP_DONG_API_KH.md`: bảng cửa + "Ghi chú v<số>" + nhật ký + JSON; PHIEN_BAN 27 TẠM (chat đánh lại khi gộp); mục "Đã hẹn" thêm `CHUA_DONG_Y`
  (bắt buộc — CHƯA bật trong việc này) và câu "xoá tài khoản giữ dòng đồng ý (chỉ id khách)". `cong_cu/thu_HOPDONG_KH.js` xanh. `BAO_APPKH.md` ngắn.
### C. Sao lưu
- C1 `pos_kh_dong_y` vào BACKUP_TABLES (bằng chứng pháp lý — phải có trong bản sao lưu); phép D2c của thu_SAOLUU2 xanh. Khôi phục: theo khuôn bảng sổ hiện có
  (kế hoạch nêu rõ chọn khuôn nào và vì sao; không cho khôi phục ghi đè / xoá dòng đã có).
### D. Kiểm
- D1 `cong_cu/thu_DONGY1.js` (máy chủ thật + CSDL thử) ĐỎ trên gốc. Ca bắt buộc: đăng ký mới có trường → 1 dòng `dang_ky` đúng số, đúng giờ dạng getNow, /toi trả
  số đó · không trường → tạo được, /toi null · sai kiểu ("1", 0, 10000, 1.5, -1, null, {}, []) cho SĐT mới → 400 + KHÔNG tạo khách + KHÔNG tốn lượt thử · khách cũ gửi
  sai → vẫn đăng nhập · /toi/dong-y lớn hơn → ghi; bằng → không thêm dòng; nhỏ hơn → không ghi, trả số cũ · hai lần song song cùng số → 1 dòng · không token → 401 ·
  khách A gửi không ghi được cho khách B · khách quầy tạo (customers-v2) → /toi null · ngưỡng 1 / 9999 qua, 0 / 10000 chặn.
- D2 K5 phải KHÔNG bị chặn: đăng nhập mã / mật khẩu của khách cũ không gửi trường; App bản cũ (không gửi gì) đăng ký được; bài KH-*, MATKHAU-1, KHACH-APP-1,
  SAOLUU-2, HOPDONG_KH xanh.
- D3 Đột biến (VS- + BV-, đối chứng): bỏ ghi dòng đăng ký · ghi ngoài giao dịch tạo khách · nhận chuỗi "1" · bỏ chặn "nhỏ hơn" · bỏ điều kiện chống ghi đôi · lấy khách
  từ thân thay token · kiểm sai kiểu SAU khi tốn lượt · thêm UPDATE / DELETE vào bảng.
- D4 `/soat-bao-mat`, `/ra-soat`, `npm test`, `--day-du`, `node tu_chay/cong.js chay` ĐẠT. Không đổi giao diện quầy → không cần thử tay ở quầy.

## Phạm vi
- viec/DONG-Y-1/**
- server/utils/dongY.js
- server/utils/maKhach.js
- server/routes/kh/**
- server/nang_cap/048_dong_y_chinh_sach.js
- server/routes/backup.js
- server/utils/khoiPhuc.js
- HOP_DONG_API_KH.md
- cong_cu/thu_DONGY1.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~120 dòng code + ~400 dòng thử. **Phương án đơn giản nhất đã xét:** một bảng chỉ thêm dòng (không cột mới ở pos_customers — một nguồn sự thật); số bắt buộc / số
phiên bản hiện hành KHÔNG lưu ở POS (App KH giữ); không màn quầy, không công tắc.

## Đổi cấu trúc DB
có — bảng `pos_kh_dong_y` (bước 048, chỉ THÊM).

## Thư viện mới
không

## Soát bảo mật
có (khách chỉ ghi cho chính mình, không lộ việc SĐT là khách qua mã lỗi mới, ghi đôi, kiểu dữ liệu lạ vào câu SQL)

## Cấm
- KHÔNG bật bắt buộc (`CHUA_DONG_Y` chỉ ghi vào "Đã hẹn"); KHÔNG đổi thứ tự kiểm / đếm lượt của xacMinhMa ngoài việc thêm một kiểm cùng chỗ XUNG_HO_SAI.
- KHÔNG đụng tiền, đơn, ví, điểm; KHÔNG sửa client/src/**; KHÔNG sửa server/routes/orders.js, server/utils/donApp.js, server/routes/customers-v2.js.
- KHÔNG gộp, KHÔNG đụng main.

## Chủ quán duyệt kế hoạch — 02.12.2026 19:15 ("duyệt", chat bàn 45 chép)
- Duyệt kế hoạch `ke_hoach.md` @51a73897 đúng như viết (P1–P6 phương án A, ca T1–T7, 12 đột biến).
- Q1 đồng ý đề xuất: MỘT luật cho cả ba cửa — chỉ ghi khi số bản LỚN HƠN số đang lưu (mỗi dòng = lần đầu khách đồng ý bản đó). Câu B1 "khách cũ đúng → ghi
  `dang_nhap`" hiểu là: ghi `dang_nhap` khi số lớn hơn số đang lưu.
- Q2 đồng ý đề xuất: KHÔNG trigger; khoá bằng phép quét code (T1b/T1c) + `BANG_KHONG_KHOI_PHUC` (T6a).
- Thứ tự gộp tối CN 06.12: DONG-Y-1 gộp SAU khi App KH báo "App đã gộp" và sau XOA-TK-1 → THONG-BAO-1 → WALLET-1; chat đánh lại PHIEN_BAN lúc gộp (máy ghi 27 tạm).
