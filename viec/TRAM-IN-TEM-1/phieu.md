# TRAM-IN-TEM-1 — Khổ tem cài được ở màn Trạm in (mặc định 50 × 30 mm, khe 2 mm) thay cho số cứng 40 × 30

<!-- Phiếu do chat POS bàn 46 soạn 05.12.2026 (main eb5eab8c). Máy: Claude Code · SONNET. Việc thường (in) → chạy thẳng.
     Lý do: chủ quán mua cuộn tem decal nhiệt 50 × 30 mm (04.12, Tân Phát); code trạm in viết cứng 40 × 30 → tem in lệch / thiếu.
     CHAT ĐÃ ĐỌC: tram_in/may_in.js:14 `const TEM = { rongMm: 40, caoMm: 30, khoangMm: 2 }`, :53 lệnh TSPL `SIZE … GAP …`; client/src/pages/TramIn/VeTrang.jsx:22
     `CHAM.temRong 320 / temCao 240` (203 dpi = 8 chấm/mm); tram_in/thu_tram.js:76 ca M6 khoá 40×30; client/src/pages/TramIn/index.jsx:164-235 khối chủ quán (chế độ 2/3 máy, địa chỉ IP, khoá, bộ cài). -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 Màn Trạm in (khối chủ quán, cạnh địa chỉ máy in): 3 ô "Khổ tem: rộng __ mm × cao __ mm, khe __ mm" — mặc định **50 × 30, khe 2**; giới hạn hợp lý (rộng 20–110, cao 15–100,
  khe 0–10, số nguyên); Lưu cùng nút Lưu đang có; sai → lời máy chủ.
- A2 Máy chủ lưu một chỗ (cùng chỗ đang lưu chế độ / IP của trạm), trả cho trạm cùng lượt lấy lệnh in; trạm dùng số này cho lệnh TSPL `SIZE` / `GAP` và cho khung vẽ tem
  (chấm = mm × 8, 203 dpi). Không có số (dữ liệu cũ) → 50 × 30 × 2.
- A3 Đường in tem qua trình duyệt (không trạm) dùng cùng khổ (grep `temRong` / `40×30` / `40 mm` khắp client/src — K4).
- A4 `tram_in/thu_tram.js` + bài thử mới ĐỎ trên gốc: lệnh TSPL ra đúng `SIZE 50 mm,30 mm` / `GAP 2 mm` mặc định và đúng số cài; khung vẽ 400 × 240 chấm; giá trị ngoài giới hạn bị từ chối.
  `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A5 Thử tay (chủ quán, khi cài trạm): in 1 đơn có 2 ly → 2 tem đúng khổ 50 × 30, chữ không tràn mép.

## KHÔNG làm
- Không đổi nội dung tem, không đổi bill, không thêm ngôn ngữ máy in khác (ZPL để việc sau nếu chủ quán dùng Zebra cho trạm).

## Phạm vi
- client/src/components/InPhieu.jsx
- client/src/pages/InvoiceSettings.jsx
- viec/TRAM-IN-TEM-1/**
- tram_in/**
- client/src/pages/TramIn/**
- client/src/utils/tramIn.js
- client/src/utils/inPhieu.js
- client/src/utils/hoaDon.js
- client/dist/**
- server/routes/in.js
- server/utils/hangDoiIn.js
- server/utils/khoaTramIn.js
- server/nang_cap/066_kho_tem.js
- server/database.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~80 dòng code + ~120 dòng thử.

## Đổi cấu trúc DB
có thể — bước **066** nếu cần cột mới (chỉ THÊM); không cần thì bỏ trống.

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.

## Chat POS bàn 46 trả lời (05.12.2026 13:00)
- Thêm vào Phạm vi (ở trên): `client/src/components/InPhieu.jsx`, `client/src/pages/InvoiceSettings.jsx`.
- **Chọn A:** lưu khổ tem MỘT khoá trong cài đặt chung (`invoice_tem_kho`, vd `{"rong":50,"cao":30,"khe":2}` hoặc dạng máy chọn — ghi rõ trong kế hoạch); KHÔNG bước 066.
- **Một chỗ sửa duy nhất:** ô khổ tem đặt ở **Cài đặt hoá đơn** (thay ô "Khổ" của tem hiện có — rộng / cao / khe, mặc định 50 × 30 × 2, giới hạn như A1). Màn Trạm in KHÔNG có ô
  riêng — chỉ một dòng chỉ xem "Khổ tem: 50 × 30 mm · sửa ở Cài đặt hoá đơn" (thay A1 của phiếu: một dữ liệu một chỗ sửa).
- Tờ tem vẽ (InPhieu.jsx) theo đúng khổ cài, cả đường trạm lẫn đường trình duyệt; bài thử khoá không còn `40mm` / `29.5mm` viết cứng (K4 grep).
