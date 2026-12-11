# TRAM-HOC-2 — "Học lại khổ tem": máy tem Xprinter thật không chạy → thêm các cách học khác, chủ quán thử từng cách trên máy thật

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 17:20 (main 65ad9eaf). Việc THƯỜNG (in / trạm) → chạy thẳng, KHÔNG chờ duyệt.
     Chủ quán 16:16: bấm "Học lại khổ tem" → thông báo xanh, trạm xanh, nhưng máy tem KHÔNG chạy. 16:49: "làm luôn việc này được không? tôi lùi khai trương 1 ngày".
     CHAT ĐÃ XEM (màn Trạm in thật, 16:27): "In thử · Học khổ tem ×2 · 16:15 · ✓ Đã in" → trạm đã gửi byte tới máy tem 192.168.1.11 (MAC 00:5A:BA:B9:D3:0A) và
     máy trả lời "sẵn sàng" sau đó — nghĩa là máy NHẬN nhưng BỎ QUA lệnh. In tem thường (TSPL) chạy tốt trên cùng máy.
     Code đã đọc (main): tram_in/may_in.js:61–64 `tsplHocKho` = "SIZE r mm,c mm\r\nGAP k mm,0 mm\r\nGAPDETECT\r\n"; tram_in/tram_in.js:28 HO_TRO = ['hoc_kho'],
     :119–120 nhánh hoc_kho gửi M.noi(ip, bytes, 0, CONG_MAY); server/utils/hangDoiIn.js:18–23, 58, 107–120, 298 (lệnh thử HOC_KHO, tramHieu); client TramIn/index.jsx:137–141.
     Máy tem: Xprinter Q361U (TSPL). Hướng dẫn tay đã gửi chủ quán: giữ FEED 2–3 giây (tự học khổ). -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Vì sao
Máy thật bỏ qua `GAPDETECT` không tham số. Không có máy thật để máy thử → làm sẵn VÀI CÁCH theo sổ lệnh TSPL/TSPL2 (TSC), chủ quán bấm thử từng cách trên máy thật,
báo cách nào chạy; đợt sau chat chỉ giữ cách đó làm mặc định (đổi MỘT hằng số ở máy chủ, KHÔNG phải cài lại trạm).

## Nghiệm thu
- A1 **Trạm (cài lại một lần):** `tsplHocKho(kho, cach)` dựng byte theo DANH SÁCH TRẮNG `cach` (trạm KHÔNG nhận chuỗi lệnh thô từ máy chủ — an toàn):
  - `gapdetect_so` (mặc định MỚI): `SIZE r mm,c mm` · `GAP k mm,0 mm` · `GAPDETECT x,y` với x = chiều dài tem (c mm), y = khe (k mm) đổi ra điểm 203 dpi (8 điểm/mm, làm tròn) —
    sổ TSPL: máy dùng số ước lượng này để đo;
  - `gapdetect` (như hôm nay, không tham số);
  - `autodetect`: `SIZE …` · `GAP …` · `AUTODETECT`;
  - `home`: `SIZE …` · `GAP …` · `SET GAP AUTO`? — KHÔNG: chỉ dùng lệnh có trong sổ TSPL/TSPL2 bản TSC; máy tự đọc sổ và chọn lệnh "kéo tem tới mép tem kế tiếp" có thật
    (vd `HOME` hoặc `FORMFEED` sau `SIZE/GAP`) — ghi rõ trang sổ trong chú thích, KHÔNG đoán lệnh.
  `cach` lạ / thiếu → `gapdetect_so`. Trạm báo `ho_tro` thêm `hoc_kho_cach` (trạm cũ chỉ có `hoc_kho` → máy chủ chỉ gửi kiểu cũ, không gửi `cach`).
- A2 **Máy chủ:** lệnh thử `hoc_kho` mang `du_lieu.cach`; hằng số MỘT chỗ `CACH_HOC_KHO_MAC_DINH = 'gapdetect_so'` (đổi sau khi chủ quán báo cách chạy được);
  POST `/in/thu` nhận `cach` tuỳ chọn (danh sách trắng như trạm; sai → 400 mã có sẵn hoặc mã mới `CACH_HOC_KHO_SAI`); trạm cũ (không `hoc_kho_cach`) + có `cach` → 409 `TRAM_CHUA_HO_TRO`
  (cùng câu "Cần cài lại trạm in…").
- A3 **Màn Trạm in:** nút "Học lại khổ tem" giữ nguyên (gửi cách mặc định). Dưới nút thêm một dòng gập "▸ Máy tem không chạy? Thử cách khác" → mở ra 3–4 nút nhỏ
  "Cách 1 · Cách 2 · …" (mỗi nút ghi tên ngắn dễ hiểu, vd "Cách 2 — tự dò"), câu hướng dẫn: "Bấm từng cách, cách nào làm máy tem chạy ra vài tem rồi dừng đúng mép là được —
  nhắn chat tên cách đó." + nhắc cách tay: "Hoặc giữ nút FEED trên máy tem 2–3 giây tới khi kêu bíp." Chỉ hiện khi trạm báo `hoc_kho_cach`.
- A4 Bài thử ĐỎ trên gốc: byte đúng từng cách (khổ 50 × 30 khe 4 → `GAPDETECT 240,32`; khổ khác → số khác, làm tròn đúng); cách lạ → mặc định; trạm cũ không nhận `cach`;
  máy chủ chặn cách ngoài danh sách; màn hiện / ẩn dòng gập theo `hoc_kho_cach`. Đột biến từng vế. Cập nhật bài TRAM-GON-1 nếu đổi chữ (bài sửa thường, ghi `SỐ CA`).
  `npm test`, build dist, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
  **Lưu ý cổng GitHub:** máy cổng KHÔNG có Chromium — ca đổi phải có phần TĨNH đỏ trên gốc; dòng `SỐ CA` ghi số ca tất định (không tính ca Chromium).
- A5 **Thử tay (chủ quán):** cài lại trạm in (như lần trước — chat gửi lại hướng dẫn) → Trạm in › "▸ Máy tem không chạy? Thử cách khác" → bấm Cách 1, nhìn máy tem;
  không chạy thì Cách 2… → nhắn chat cách nào chạy.

## KHÔNG làm
- Không đổi cách in tem / bill thường, khổ tem, hàng đợi, khoá trạm. Không gửi chuỗi lệnh thô từ máy chủ / màn xuống máy in.

## Phạm vi
- viec/TRAM-HOC-2/**
- client/src/pages/TramIn/**
- client/src/utils/api.js
- client/src/utils/tramIn.js
- client/dist/**
- server/utils/hangDoiIn.js
- server/routes/in.js
- tram_in/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~80 dòng code + ~200 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
