# TRAM-GON-1 — Màn Trạm in: "Đã xong gần đây" gọn theo đơn (mở ra xem chi tiết) + nút "Học lại khổ tem"

<!-- Phiếu do chat POS bàn 49 soạn 08.12.2026 10:25 (main f17fa62e). Việc THƯỜNG (giao diện + in) → chạy thẳng, không chờ duyệt.
     Chủ quán 08.12 10:16 (ảnh màn Trạm in): "Đoạn này hiển thị hơi bị dài dòng cần thu vào và có thể bấm để drop down, chỉ cần hiển thị 1 đơn 1 dòng và
     expand để hiển thị đủ thông tin chi tiết các loại bill và tem được in. Bảng đó cũng chỉ nên hiển thị khoảng 5 đơn gần nhất và có nút để hiển thị đầy đủ.
     Thêm nút học lại khổ (chỉ cần dùng mỗi khi thay giấy)." — 10:07 máy tem in 2 tem nhưng đẩy ra tem trắng thứ 3, tem đầu in sát mép trên (cảm biến khe chưa học khổ).
     CHAT ĐÃ ĐỌC (main f17fa62e):
     - client/src/pages/TramIn/index.jsx: `xong` = lệnh không ở cho/dang_in/loi (~dòng 79); `dong(l)` vẽ MỘT lệnh một hàng (mã đơn · loại · trạng thái · giờ người · In lại);
       `bang(xong)` ở khối "Đã xong gần đây" (~dòng 154). Lệnh in thử: `l.nguon === 'thu'`.
     - server/utils/hangDoiIn.js `danhSach()` (~dòng 362): lệnh đã xong `ORDER BY l.id DESC LIMIT 30` (số cứng, theo LỆNH chứ không theo đơn).
     - tram_in/may_in.js:48–56 tem TSPL: `SIZE w mm,h mm / GAP g mm,0 mm / DIRECTION 1 / CLS / BITMAP … / PRINT 1,1` — mỗi tem đúng một PRINT (máy chủ không gửi thừa).
     - Trạm tải tệp chương trình MỘT LẦN lúc cài (tram_in/cai_tram_in.cmd dòng 20: tram_in.js, ve.js, may_in.js, tim_may.js, khay.ps1) → đổi tram_in/ thì chủ quán phải
       chạy lại bộ cài. Trạm cũ chưa cài lại vẫn đang chạy ở quán → KHÔNG được gửi cho nó lệnh nó không hiểu.
     - ban_mau_pos: "sổ lệnh" của bản mẫu (ban_mau_pos.html ~dòng 965) là sổ nhỏ TRONG thẻ đơn, không phải danh sách màn Trạm in → việc này KHÔNG đổi bản mẫu. -->

**Không chờ duyệt** — làm hết, giữ đúng Nghiệm thu.

## Nghiệm thu
### A. "Đã xong gần đây" — một đơn một dòng
- A1 Khối "Đã xong gần đây" gom lệnh theo ĐƠN (`order_id`; lệnh in thử gom thành một dòng "In thử" riêng theo lượt, không trộn với đơn thật). Mỗi dòng: mã đơn (· App nếu đơn App) —
  tóm tắt tờ đã in (vd "Bill ×2 · Tem 2 · Pha chế", có "in lại" nếu có lệnh in lại) — giờ lệnh MỚI nhất + người — trạng thái gộp: ✓ "Đã in" (xanh) khi mọi lệnh đã in;
  có lệnh "Đã in lại / bỏ — trạm mất kết nối" hay lệnh khác không phải đã in → chữ vàng nói rõ "có tờ bị bỏ" — và dấu ▸ / ▾.
- A2 Bấm dòng → mở ra (▾) đúng các hàng chi tiết như hôm nay (dùng LẠI `dong(l)`, không chép khuôn), kể cả nút **In lại** từng tờ. Bấm lại → thu vào. Mặc định thu.
  Nút "In lại" CHỈ có ở hàng chi tiết (dòng gộp không có nút in — tránh in nhầm cả đơn).
- A3 Mặc định hiện **5 đơn** gần nhất (hằng số có tên, một chỗ). Còn nhiều hơn → nút **"Xem tất cả (n đơn)"** / "Thu gọn". Máy chủ trả lệnh đã xong theo **số ĐƠN**
  (vd 30 đơn gần nhất — hằng số có tên trong hangDoiIn.js) thay vì 30 LỆNH, để một đơn không bị cắt mất nửa số tờ ở cuối danh sách; ghi số đó trong trang_thai.md.
- A4 Các khối "Lệnh in lỗi", "Đơn đang chờ in", "Đang chờ / đang in" GIỮ NGUYÊN (mỗi lệnh một hàng, nút In lại / In bằng máy này như cũ) — lệnh cần xử lý phải thấy ngay.
- A5 Điện thoại 390 px: dòng gộp không tràn ngang (tóm tắt xuống dòng được), ô bấm đủ lớn.

### B. Nút "Học lại khổ tem"
- B1 Màn Trạm in, cạnh khối "In thử": nút **"Học lại khổ tem"** + một dòng chữ nhỏ: "Dùng khi thay cuộn tem, hoặc tem in lệch / chạy thừa tem trắng. Máy sẽ chạy ra vài tem trắng — xé bỏ."
  Ai mở được màn Trạm in thì bấm được (cùng cổng với In thử). Giới hạn: tối đa 1 lệnh học khổ đang chờ (bấm thêm → "đang chờ học khổ").
- B2 Bấm → một lệnh đi CÙNG hàng đợi tới **máy tem** (theo chế độ 2 / 3 máy), dùng lại cách lưu lệnh không gắn đơn của In thử (IN-THU-1) — không tạo đơn, không đụng tiền /
  kho / số HD / báo cáo. Trạm nhận lệnh → gửi máy tem lệnh TSPL học khe: khổ đang cài (SIZE / GAP từ Cài đặt hoá đơn) rồi `GAPDETECT` (máy tra tài liệu TSPL Xprinter, chọn lệnh
  đúng, ghi nguồn trong trang_thai.md). Lỗi máy (mất nối, mở nắp) → lệnh báo lỗi như lệnh thường, KHÔNG tự làm lại (luật 5). Danh sách hiện dòng "Học khổ tem".
- B3 **Trạm cũ không bị hỏng:** trạm mới báo khả năng của mình khi hỏi việc (vd `ho_tro: ['hoc_kho']` trong thân POST /may/nhan). Máy chủ CHỈ giao lệnh học khổ cho trạm đã báo hỗ trợ;
  trạm chưa cài lại → nút hiện mờ + chữ "Cần cài lại trạm in để dùng nút này (Trạm in › Cài đặt trạm in › tải bộ cài)". Trạm cũ không bao giờ nhận lệnh lạ, không in rác.
- B4 Hướng dẫn chủ quán cài lại trạm in (lời thường, 5–7 bước, bấm ở đâu) ghi cuối `trang_thai.md` mục "Hướng dẫn chủ quán" — chat chuyển cho chủ quán sau khi gộp.

### C. Kiểm
- C1 Bài thử ĐỎ trên gốc `cong_cu/thu_TRAMGON1.js` (+ mở rộng `tram_in/thu_tram.js` nếu cần):
  A — gom theo đơn (đơn có 4 lệnh → 1 dòng; tóm tắt đúng; lệnh bị bỏ → chữ vàng; in thử tách riêng); mặc định 5 dòng, ca 5 đơn (không có nút Xem tất cả) và 6 đơn (có);
  mở ra thấy đủ hàng + In lại gọi đúng id lệnh; máy chủ trả theo số đơn (ca đơn nhiều lệnh nằm ở mép giới hạn không bị cắt). Dựng màn thật, không dò chuỗi.
  B — lệnh học khổ: trạm giả có `ho_tro` nhận được và gửi máy tem giả đúng chuỗi TSPL (SIZE/GAP theo khổ cài + lệnh học); trạm giả KHÔNG báo hỗ trợ → không bao giờ nhận lệnh đó,
  lệnh thường vẫn chạy (K5); chế độ 3 máy → đúng máy tem; giới hạn 1 lệnh chờ (ca ngay dưới / ngay trên); không có pos_orders / doanh thu mới; quyền như In thử.
  Đột biến từng vế (gom sai khoá, bỏ giới hạn 5, gửi lệnh cho trạm không hỗ trợ, bỏ giới hạn chờ, gửi máy bill). `npm test`, build dist, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- C2 Thử tay (chủ quán): (1) Trạm in › "Đã xong gần đây" thấy 5 đơn, mỗi đơn một dòng → bấm một dòng mở ra thấy bill / tem / pha chế → bấm "Xem tất cả".
  (2) Sau khi cài lại trạm: bấm "Học lại khổ tem" → máy tem chạy vài tem trắng → In thử tem → ra đúng 1 tem, chữ không sát mép.

## KHÔNG làm
- Không đổi bản mẫu ban_mau_pos, khuôn bill / tem / phiếu, phần "Tạm dừng in đơn App", khối lỗi / đang chờ (A4).
- Không tự gửi lệnh học khổ (không tự học mỗi lần in, không tự học khi đổi Cài đặt) — chỉ khi người bấm.

## Phạm vi
- viec/TRAM-GON-1/**
- client/src/pages/TramIn/**
- client/src/utils/api.js
- client/src/utils/tramIn.js
- client/dist/**
- server/utils/hangDoiIn.js
- server/routes/in.js
- server/nang_cap/075_*.js
- server/nang_cap/chay.js
- tram_in/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~200 dòng code + ~300 dòng thử.

## Đổi cấu trúc DB
có thể (chỉ THÊM, bước 075 — ghi lý do; ưu tiên dùng lại cách lưu lệnh in thử, không đổi bảng).

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main.
