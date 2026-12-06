# P17 — Trạm in trên máy Windows: in thẳng ra máy bill (tự cắt liên) + máy tem, hàng đợi in, tạm dừng in đơn App

<!-- Phiếu do chat POS bàn 45 soạn 03.12.2026 (main 883f2375). Máy: Claude Code · OPUS. Việc in (không tiền) nhưng là phần cứng mới → "Chờ duyệt kế hoạch"
     (chờ tên máy in). Chủ quán chốt: bản mẫu ban_mau_pos/DAC_TA.md (6 luật thiết kế — luật 4 "IN LẠI · LẦN n", luật 5 "lệnh in không bao giờ mất; máy báo lỗi
     thì KHÔNG tự in lại"); 03.11 (đơn App in đủ bill + tem như quầy, tự in không cần bấm; hàng đợi ưu tiên quầy: in nốt đơn đang dở → đơn quầy → đơn App;
     in lại thật đơn giản; kẹt / hết giấy / lỗi); 09.11 máy bill tự cắt rời từng liên; 03.11 cài đặt 2 máy / 3 máy (bill in 3 tờ: khách, quầy, pha chế);
     03.12 11:40 "đã có máy Windows"; duyệt mẫu 03.12 14:40 "P17 1a 2a" + ý thêm: (i) khẩn cấp thì LƯU đơn để in sau, giữ trên màn hình tới khi xử lý;
     (ii) nút "Tạm dừng in đơn App" khi quán đông.
     CHAT ĐÃ ĐỌC: hiện in qua trình duyệt (P16; routes/hoaDon.js GET /:id dựng dữ liệu in, so_lan_in / in_lai :23–26 :149); chưa có bảng hàng đợi in. -->

**Chờ duyệt kế hoạch:** viết `viec/P17/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`. Kế hoạch hỏi chủ quán TÊN MẪU 2 máy in (nếu chat
chưa ghi vào phiếu) — chủ quán đang cài driver.

## Máy in (chủ quán 03.12 15:11: mua T6 04.12)
- Bill: **Xprinter XP-Q80BS** (USB + LAN, K80, dao cắt). Tem: **Xprinter Q361U bản USB + LAN** (Q361UL, tem nhiệt 40×30). Mua ở Tân Phát.
- Máy về T6 04 → kế hoạch KHÔNG chờ: thiết kế theo hai mẫu này (lệnh ESC/POS cho bill, TSPL cho tem — kế hoạch kiểm tài liệu Xprinter), phần in thật
  ghi CHƯA KIỂM tới khi chủ quán gửi ảnh trang tự kiểm tra + nhãn đáy máy.

## Nghiệm thu
### A. Trạm in (chương trình trên Windows)
- A1 Chương trình nhỏ chạy nền trên Windows 10/11, một bộ cài bấm đúp (tự chạy khi bật máy), biểu tượng nhỏ góc màn hình (xanh = chạy, đỏ = lỗi). Kết nối
  POS bằng khoá riêng của trạm (tạo / thu hồi ở POS, chỉ chủ quán) — không dùng tài khoản nhân viên. Chỉ GỌI RA POS (không mở cổng nhận trên máy quán).
- A2 Nhận lệnh in từ POS, in thẳng (không hộp in) ra máy bill 80 mm + máy tem theo driver Windows / lệnh máy in phổ biến (kế hoạch chọn cách ít phụ thuộc nhất,
  ĐO trên tên máy thật). Máy bill tự cắt từng liên.
- A3 Báo trạng thái về POS mỗi ≤ 15 giây; máy in báo lỗi (hết giấy, kẹt, mất kết nối) → báo về POS.
### B. Hàng đợi in ở POS
- B1 Mọi lệnh in (bill, tem, phiếu pha chế) vào hàng đợi, KHÔNG bao giờ mất. Thứ tự: in nốt đơn đang dở → đơn quầy → đơn App.
- B2 Lỗi in → KHÔNG tự in lại; thanh ĐỎ trên MỌI màn POS + tiếng báo (AM-THANH-1), tới khi in lại xong (1a). Đơn lỗi được GIỮ trên màn "Trạm in" tới khi có
  người bấm "In lại" (ý thêm i). Tờ in lại có "IN LẠI · LẦN n".
- B3 Trạm tắt (mất điện / mạng) (2a): lệnh giữ trong hàng đợi, POS báo VÀNG "Trạm in đang tắt"; gấp thì nhân viên bấm "In bằng máy này" từng đơn (in qua
  trình duyệt như P16) — đơn đó đánh dấu đã in để trạm bật lại KHÔNG in trùng.
- B4 Nút **"Tạm dừng in đơn App"** (ý thêm ii): bấm → đơn App vẫn vào hàng đợi nhưng không in, POS hiện "N đơn App chờ in"; bấm "In tiếp" → in lần lượt.
  Tạm dừng không ảnh hưởng đơn quầy. Không tự bật lại.
- B4b **In lại bất kỳ lúc nào** (chủ quán 03.12 15:04): in lỗi, in SAI, kẹt giấy, hết giấy → nhân viên chọn đơn (trên màn Trạm in hoặc Lịch sử đơn) → chọn tờ
  (bill / tem từng ly / phiếu pha chế) → "In lại" → vào hàng đợi, ra máy, tờ có "IN LẠI · LẦN n". Không cần quyền quản lý; nhật ký ghi ai in lại.
- B5 Cài đặt: chế độ 2 máy (bill + tem) / 3 máy (thêm phiếu pha chế); số liên bill (đang có).
### C. Kiểm
- C1 Bài thử `cong_cu/thu_P17.js` ĐỎ trên gốc: thứ tự hàng đợi; lỗi không tự in lại; in lại có LẦN n; trạm tắt → giữ; "In bằng máy này" không in trùng khi trạm
  bật lại; tạm dừng đơn App (đơn quầy vẫn in); khoá trạm sai / thu hồi → 401; khoá trạm không đọc được dữ liệu khác. K5: không có trạm → in qua trình duyệt
  y như hôm nay (thu_P16 / bản mẫu ban_mau_pos 186 đạt).
- C2 Trạm: bài thử phần không cần máy in thật (dựng lệnh, đọc trạng thái giả). Phần in thật → CHƯA KIỂM + 3 bước chủ quán thử tay.
- C3 Đột biến + đối chứng. `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- C4 Thử tay (chủ quán, máy Windows): (1) Tải bộ cài từ POS (Quản lý › In bill & tem › Trạm in) → bấm đúp → biểu tượng xanh. (2) Bán một đơn thử → bill 2 liên
  cắt rời + tem ra đúng máy. (3) Rút giấy máy bill → POS báo đỏ → lắp giấy → "In lại" → tờ có "IN LẠI · LẦN 1".

## Phạm vi
- viec/P17/**
- tram_in/**
- server/routes/hoaDon.js
- server/routes/in.js
- server/utils/**
- server/routes/settings.js
- server/index.js
- server/nang_cap/059_tram_in.js
- server/database.js
- server/routes/backup.js
- client/src/**
- client/dist/**
- ban_mau_pos/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~600 dòng code (POS ~300, trạm ~300) + ~400 dòng thử. Thư viện cho trạm: chỉ khi tự viết dài hơn ~50 dòng hoặc kém an toàn — kế hoạch nêu + chat duyệt.

## Đổi cấu trúc DB
có — bước **059** (bảng lệnh in + khoá trạm). Chỉ THÊM.

## Thư viện mới
có thể (phần trạm: đóng gói Windows / in thô) — kế hoạch nêu tên, lý do, chat duyệt (ghi package.json của trạm, không đụng package.json POS nếu không cần).

## Soát bảo mật
có (khoá trạm, cửa mới)

## Cấm
- KHÔNG bỏ đường in qua trình duyệt. KHÔNG đổi mẫu bill / tem đã chốt (ban_mau_pos chỉ THÊM màn Trạm in nếu cần, 186 phép không giảm). KHÔNG tự in lại khi lỗi.
- KHÔNG gộp, KHÔNG đụng main. Số bước 059.

## Cách duyệt kế hoạch (chủ quán chốt 03.12 11:40 + 14:40)
Chủ quán đã DUYỆT TRƯỚC MỘT LẦN qua trang "Duyệt mẫu POS tới 10.12" (Artifact 5Tu2aEhuzHM5ajd5mYPdCL) + `claude/DUYET_TRUOC_10122026.md` (Project).
Kế hoạch máy nằm GỌN trong mục "Nghiệm thu" + "Cấm" của phiếu này → **chat POS duyệt thay** (commit `PHIEU: <MÃ> — chat duyet thay theo DUYET-MAU-0312`).
Kế hoạch có câu hỏi MỚI (chưa có trả lời trong phiếu / sổ quyết định) hoặc muốn làm THÊM ngoài Nghiệm thu → ghi `## Câu hỏi`, chat hỏi chủ quán.
Không làm quá: thứ gì không có trong Nghiệm thu thì KHÔNG làm, ghi `## Phát hiện`.

## Duyệt kế hoạch — 03.12.2026 17:20 (chat POS bàn 45 duyệt thay theo DUYET-MAU-0312)
- Duyệt `ke_hoach.md` @4345c5d3 đúng như viết.
- Câu 1 = CÓ: hai máy in cắm DÂY MẠNG vào cùng modem với máy Windows (chủ quán mua 2 máy bản USB + LAN ngày 04.12; chat dặn mua thêm dây mạng).
- Câu 2 = CÓ: Node tải từ trang chính hãng lúc cài, có kiểm mã; dùng Edge có sẵn; không thêm thư viện.
- Câu 3 = CÓ: tem + phiếu pha chế in lại ghi "IN LẠI · LẦN n" — đúng luật 4 bản mẫu đã chốt ("Tờ in lại luôn có dòng IN LẠI · LẦN n"), không phải đổi thiết kế.
- Câu 4 = CÓ: không sửa bản mẫu (186 phép giữ); ai bán hàng cũng bấm được "Tạm dừng in đơn App".
- Câu 5 = CHẤP NHẬN ~980 dòng code (ba phần: máy chủ, quầy, trạm).
- Hai Phát hiện (thiếu bước 046–048 / 050–058 trên nhánh; cửa nhật ký in trả lỗi nội bộ) — ghi nhận; số 059 giữ; lỗi cửa nhật ký in để DON-DEP-1.
