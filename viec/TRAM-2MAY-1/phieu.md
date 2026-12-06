# TRAM-2MAY-1 — Chế độ 2 máy: phiếu pha chế in ra MÁY BILL (không chặn cả lệnh in)

<!-- Phiếu do chat POS bàn 46 soạn 05.12.2026 19:25 (main 493e22a0). Máy: Claude Code · SONNET. Việc thường (in) → chạy thẳng.
     Sự cố thật (claude/YEU_CAU_TRAM_IN_GUI_POS_05122026.md LỖI 3, 19:03): chế độ 2 máy + Cài đặt in bật Phiếu pha chế → bấm In ở quầy báo đỏ
     "Trạm in đang ở chế độ 2 máy — phiếu pha chế chưa có máy in", CẢ bill + tem không in (rơi về in trình duyệt).
     CHAT ĐÃ ĐỌC: server/utils/hangDoiIn.js:37 `loaiCuaCheDo` (2 máy → ['bill','tem']), :58 quayGuiIn chặn TOÀN lệnh nếu có pha_che; :85 themDonApp LỌC BỎ
     pha_che ở 2 máy (đơn App: không in phiếu pha chế — lệch với quầy); :13 MAY_CUA pha_che → 'pc'; tram_in/tram_in.js:61 cacMay 2 máy = bill, tem.
     Cách tạm chủ quán đang chạy (19:09): chế độ 3 máy, IP máy pha chế = IP máy bill (192.168.1.4) → in được.
     Chủ quán (ghi nhớ quầy): 2 máy = phiếu pha chế ra máy BILL (liên cắt rời); không được chặn bill / tem. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
- A1 Chế độ 2 máy: phiếu pha chế đi tới máy BILL (một chỗ quyết định "loại tờ → máy" theo chế độ — một hàm, dùng ở máy chủ VÀ trạm; K4: quayGuiIn, themDonApp,
  lượt trạm lấy việc :136-137, trạng thái máy :221, tram_in.js cacMay). Đơn quầy lẫn đơn App ở 2 máy đều in phiếu pha chế (nếu Cài đặt in bật) ra máy bill.
  Máy bill hết giấy / lỗi → phiếu pha chế chờ cùng bill (không mất lệnh, không tự in lại — luật §9.5).
- A2 Chế độ 3 máy giữ nguyên. Cấu hình cũ "3 máy, IP pha chế = IP bill" vẫn chạy đúng (không in trùng).
- A3 Màn Trạm in: chế độ 2 máy hiện một dòng "Phiếu pha chế in ra máy bill".
- A4 Bài thử ĐỎ trên gốc: 2 máy + chọn bill+tem+pha_che → 200, lệnh pha_che giao cho máy bill; đơn App 2 máy có lệnh pha_che; 3 máy như cũ (ca phải KHÔNG đổi).
  Đột biến: trả lại chặn 400 → BẮT; pha_che 2 máy → 'pc' → BẮT. `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT. `tram_in/thu_tram.js` xanh.
- A5 Thử tay (chủ quán): chuyển về "2 máy", bán 1 đơn → máy bill ra bill + phiếu pha chế, máy tem ra tem. Nếu tram_in.js đổi → chạy lại bộ cài trạm (ghi rõ trong báo cáo).

## KHÔNG làm
- Không đổi nội dung tờ in, không đổi Cài đặt in, không thêm chế độ khác.

## Phạm vi
- viec/TRAM-2MAY-1/**
- server/utils/hangDoiIn.js
- server/routes/in.js
- tram_in/**
- client/src/pages/TramIn/**
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~40 dòng code + ~100 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
