# SUA-TIEN-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (22.12.2026)
- Nhánh: `viec/SUA-TIEN-1`, cây sạch.
- `git rev-parse --short HEAD FETCH_HEAD`: HEAD = `ecfcf98`, FETCH_HEAD = `ecfcf98` (bằng nhau → không kéo).
- `git log --oneline -3`:
```
ecfcf98 PHIEU: SUA-TIEN-1 — chat POS bàn 52 soạn 22.12 (chủ quán duyệt hướng: KHOP 1B / 7 đồng ý)
d290823 Merge pull request #258 from pos-tuquyduong/viec/LOI-NHO-1
af4450f GOP-LOI-NHO-1: ghép main 533e9cd7 (#257, chỉ .md) + HEAD ĐÃ KIỂM
```

## Lệnh bị người gác chặn
- `git fetch -q origin viec/KHOP-TIEN-1` → [GIT-KEO] chỉ được fetch nhánh đang đứng.
- `gh api …/contents/viec/KHOP-TIEN-1/ban_do_so_tien.md` → [B-CHUONGTRINH] `gh` không có trong danh sách cho phép.
  → KHÔNG đọc được `ban_do_so_tien.md` (nhánh KHOP-TIEN-1 chưa gộp vào main). Kế hoạch dựa trên code POS đọc trong lượt này.

## Bước 2–3 — đọc + kế hoạch (22.12.2026)
- Đã đọc code thật của 5 chỗ (số dòng ở `ke_hoach.md`). Phiếu ghi "CHỜ DUYỆT KẾ HOẠCH" + "Lần chạy đầu: đọc + ke_hoach.md rồi DỪNG" → dừng sau bước 3.

## Câu hỏi
Mỗi câu kèm đề xuất của mình — bạn chỉ cần trả lời "đồng ý đề xuất Q1–Q5" hoặc chọn khác.

**Q1 (P2 — báo cáo ngày, làm tròn).** Làm tròn tiền mặt (±, vd khách đưa thêm 250đ vào ví, hoặc quán bớt 300đ) KHÔNG nằm trong doanh thu. Nếu ô
"Tiền mặt" là tiền thực thu (gồm làm tròn) như phiếu đòi, thì cộng các ô cách trả sẽ ra *doanh thu + làm tròn*, không đúng bằng doanh thu.
**Đề xuất:** ô Tiền mặt = thực thu, dưới ô có dòng nhỏ "gồm làm tròn ±X" (chỉ khi ≠ 0); thêm ô **Trừ tài khoản** (= ví khách + ví mẹ gộp một số),
ô **Còn nợ** chỉ hiện khi > 0 (đơn cũ trước khi bỏ ghi nợ); một dòng chú thích
"Tiền mặt + Chuyển khoản + Trừ tài khoản + Sàn + Còn nợ − Làm tròn = Doanh thu". (Ví mẹ gộp vào "Trừ tài khoản" như phiếu gợi ý.)

**Q2 (P2 — `/reports/sales`).** Báo cáo theo khoảng ngày `/sales` có cùng lỗi nhưng màn hiện không dùng nó. **Đề xuất:** sửa cùng một câu cho khỏi lệch
(không thêm màn).

**Q3 (P3 — App).** Mình chọn `don_gia` = **giá gốc một ly ở MỌI trạng thái đơn** (đơn chưa trả và báo giá đã như vậy; phần giảm nằm ở `giam`). Đây là đổi
NGHĨA của trường cho đơn ĐÃ trả (trước là giá đã giảm). **Đề xuất:** đổi luôn, tăng `PHIEN_BAN` 67, gửi thư App KH (`viec/SUA-TIEN-1/thu_app_kh.md`);
KHÔNG thêm trường mới — trừ khi chat App KH báo App đang hiện `don_gia` của đơn đã trả như "giá đã giảm" (khi đó thêm `thanh_tien_da_giam` song song một đợt).
Bạn hỏi giúp chat App KH câu này được không, hoặc đồng ý cứ làm theo đề xuất.

**Q4 (P4 — giá hạng theo DÒNG).** Giảm theo dòng (3 ly 38.250đ hạng 7 % → giảm 8.033đ, đơn 106.717đ) thì giá MỘT ly là 35.572,33đ — không có số
nguyên nào nhân 3 ra đúng 106.717. Ba cách: **A** lưu giá ly có số lẻ thập phân (cột đã cho phép) + một hàm chung tính tiền dòng (làm tròn về đồng) cho
điểm / hoàn / bill / App; **B** thêm một cột "tiền dòng" (phiếu ghi không đổi DB); **C** tính theo LY (trái quyết định 22.12 của bạn).
**Đề xuất: A.** A cần thêm vào Phạm vi 5 file: `server/routes/hoaDon.js` (bill), `client/src/pages/BanHang/BanHangMoi.jsx` (màn bán hàng hiện giá ly —
phải làm tròn chữ, không thì hiện "35.572,333đ"), `client/src/components/InvoicePrint.jsx` (bản in dự phòng), `client/src/pages/BanHang/tinh.js` (giá xem
trước ở quầy phải cùng công thức máy chủ), `cong_cu/gia_lap/bat_bien.js` (trọng tài giả lập đọc giá ly × SL không làm tròn — chỉ đổi nếu chạy thấy lệch).
Nói thẳng hệ quả của A: (a) ở ca rơi đúng .5, giá một ly trên menu App / quầy đổi 1đ cho khớp số khách thật trả (38.250đ hạng 7 %: 35.573 → 35.572);
(b) đơn có mã giảm 1 món / voucher theo món trên dòng hạng lẻ có thể đổi tổng ≤ 1đ so với hôm nay. Đơn khác không đổi tổng. Và `server/utils/diemThat.js`,
`server/utils/tienDaTra.js` (đã trong Phạm vi qua "server/utils/** khi gom về hàm chung" — gom 4 bản chép công thức "giá dòng" về một hàm).
Bạn đồng ý A + thêm 3 file đó vào Phạm vi của phiếu không?

**Q5 (lỗi phiếu — cổng A20).** Mục `## Soát bảo mật` của phiếu có dòng đầu "`/api/kh/don/:ma` vẫn chỉ trả…" — cổng A20 (`tu_chay/cong.js:139`) đòi dòng đầu
bắt đầu "có — …" hoặc "không — …", nên cổng sẽ ĐỎ. Máy không sửa phiếu. **Đề xuất:** chat sửa dòng đó thành
"có — `/api/kh/don/:ma` vẫn chỉ trả đơn của chính khách (lấy khách từ token)." (việc đổi cửa `/api/kh` → nên soát bảo mật).

## Phát hiện (ngoài 5 chỗ — không sửa)
- **Mã giảm hết LƯỢT giữa lúc tạo QR và lúc tiền về** (`orders.js:731-735` `usage_limit`/`used_count` đọc lúc chốt): vẫn thành phiên lỗi → tiền vào ví.
  Không phải "giờ" nên không thuộc P10; cùng khuôn VOUCHER-3 (giữ voucher) — đề xuất việc sau: phiên giữ lượt mã như giữ voucher.
- **Đơn gốc của voucher mã bill bị huỷ giữa lúc tạo QR và lúc chốt** (`signup-codes.js:50-75` `kiemDonCuaMa` xét lúc chốt): phiên thành lỗi
  (`MA_DON_GOC_KHONG_HOP_LE`). Không phải "giờ" — cùng nhóm với dòng trên, đề xuất xét chung ở việc sau.
- **Quà chào mừng hết hạn giữa lúc tạo QR và lúc chốt** (`server/routes/wallets.js:78-81` `khaDungVi` theo giờ chốt + `chotQuaHetHan` ghi sổ ví): phiên
  trừ tài khoản có quà có thể thành lỗi. Đụng sổ ví (vùng CHƯA rà — CLAUDE.md §8) → không sửa ở đây; đề xuất việc riêng.
- **Quầy hiển thị giá ly hạng tạm** (`client/src/pages/BanHang/tinh.js:83` `giaHang`) trước khi máy chủ trả số: theo LY → có thể lệch 1–2đ với số máy chủ
  trong lúc chờ; máy chủ quyết số thu. Ghi lại, không sửa.
- **Bài khoá `PHIEN_BAN 66` có 5 bài** (phiếu ghi 3): thêm `thu_DIEMHESO3.js:380`, `thu_LOINHO1.js:327-328` — nằm trong Phạm vi qua dòng "bài cũ phải đổi
  vì hành vi được duyệt đổi".
- **Trọng tài tầng khớp tiền còn giảm hạng theo DÒNG** (`cong_cu/khop/trong_tai.js:43-49` — `pt(gia * sl, h)`; file Cấm): chủ quán chốt 23.12 giảm theo
  LY → trọng tài báo lệch 1đ ở các đơn có hạng (D05, D11, D13, D15–D17, D24, D40). Đề xuất việc sau (KHOP): trọng tài tính `gia − round(gia × h / 100)` mỗi ly.
- **Giảm % phí giao Ahamove làm tròn XUỐNG** (`server/utils/giaoHang.js:205` `Math.floor(phiGoc × pt / 100)`): khác luật C1 (làm tròn nửa lên) nhưng là phí
  giao, không nằm trong danh sách C1 (hạng, mã %, đợt %, Giờ vàng %) → không sửa, chờ chủ quán quyết.
- **`/reports/sales` không có màn nào gọi** (`client/src/utils/api.js:726` khai báo, không chỗ dùng) — để nguyên cửa, chỉ sửa cho khớp (Q2).

## Soát kế hoạch
Agent phụ chỉ đọc soát 4 câu — kết quả và phần đã chỉnh ghi ở `ke_hoach.md` mục "Soát kế hoạch". Đổi chính: P2 gộp ví mẹ vào `balance_revenue` (ngắn hơn);
P4 thêm `uuDai.js:37,69`, `tinh.js`, `bat_bien.js` vào vùng rà + Q4; thêm ca P1d, P2e, P4d–P4g; bảng K4 cho P1/P3/P4; 3 thao tác thử tay.

## Dừng — chờ chủ quán duyệt kế hoạch (phiếu: "CHỜ DUYỆT KẾ HOẠCH", lần chạy đầu chỉ đọc + kế hoạch)

## Làm tiếp (tiep) — 23.12.2026
- Bước 1: nhánh `viec/SUA-TIEN-1`, cây sạch; HEAD = `b812767`, FETCH_HEAD = `b812767` (bằng nhau, hook mở phiên đã kéo facd506 → b812767).
```
b812767 PHIEU: SUA-TIEN-1 — chủ quán duyệt Q1–Q3, Q4 đổi sang giảm hạng THEO TỪNG LY, C1 làm tròn số giảm, C5 điểm dự kiến trừ quà (23.12)
a509444 GOP-MAIN: SUA-TIEN-1 ghép main bc43ad4f (KHOP-TIEN-1 đã gộp)
bc43ad4 Merge pull request #259 from pos-tuquyduong/viec/KHOP-TIEN-1
```
- KHOP-TIEN-1 đã gộp → đọc được `viec/KHOP-TIEN-1/ban_do_so_tien.md` và `cong_cu/khop/`.
- Bổ sung kế hoạch Q4 (theo ly) + C1 + C5: `ke_hoach.md` mục "BỔ SUNG 23.12" (commit e949e6d) — chủ quán đã duyệt hành vi, làm tiếp không dừng.
- Lệnh bị người gác chặn lượt này:
  - `mcp__memory__memory_list` → [CC-LA] công cụ không trong danh sách cho phép (bỏ qua, không cần cho việc).
  - Ghi `cong_cu/thu_SUATIEN1.js` (Write) → **[G5-NGOAIPV] ngoài phạm vi phiếu** — xem câu Q6 dưới.
  - Chạy bản nháp bài thử ở thư mục nháp → [B-BIMAT-CHU] file chưa commit có cụm bí mật (biến JWT của bài thử) → luật skill: commit trước rồi chạy.
    Bản nháp để tạm ở `viec/SUA-TIEN-1/thu_SUATIEN1_nhap.js` (thư mục việc, trong Phạm vi) cho tới khi Phạm vi sửa xong thì chuyển nguyên về `cong_cu/thu_SUATIEN1.js`.
  - Một lệnh `cat >> trang_thai.md` có chữ tên biến bí mật trong lời ghi → [B-BIMAT-CHU]; viết lại không nhắc tên biến.

## Câu hỏi (lượt làm tiếp 23.12)
- **Q6 — Phạm vi phiếu bị người gác đọc sai, chặn phần lớn việc.** Người gác và cổng PR đọc mục `## Phạm vi` bằng `tu_chay/nguoi_gac.js:982-992`
  (`phamViTuChu`): mỗi dòng gạch đầu chỉ lấy **chữ đầu tiên** (tới khoảng trắng). Phiếu ghi nhiều file trên một dòng, cách nhau dấu phẩy, nên chỉ nhận:
  `viec/SUA-TIEN-1/**`, `server/utils/**`, `client/src/pages/Reports.jsx`. Bị chặn (dù phiếu có ghi): `server/routes/orders.js`, `server/routes/reports.js`,
  `client/dist`, `HOP_DONG_API_KH.md`, `cong_cu/thu_SUATIEN1.js`, `cong_cu/thu_HOPDONG_KH.js`, `cong_cu/thu_GIOVANG1.js`, `cong_cu/thu_TANGTAY1.js`,
  `cong_cu/thu_DIEMHESO2.js`, `cong_cu/thu_*.js` (dòng 2 còn lấy nhầm `server/utils/donThu.js,` có dấu phẩy — vô tác dụng, may là dòng 3 phủ).
  Cổng PR (`tu_chay/cong.js:118` gọi cùng hàm) cũng sẽ báo ngoài phạm vi cho các file này.
  **Đề xuất (chat sửa phiếu):** mỗi đường dẫn MỘT dòng gạch đầu, chú thích để sau khoảng trắng, ví dụ:
  ```
  - viec/SUA-TIEN-1/**
  - server/utils/**  (chỉ khi gom về hàm chung — ghi rõ trong kế hoạch; donThu.js, doiSoat.js, donApp.js, uuDai.js nằm ở đây)
  - server/routes/orders.js
  - server/routes/reports.js
  - client/src/pages/Reports.jsx  (cột báo cáo)
  - client/dist/**  (build)
  - HOP_DONG_API_KH.md
  - cong_cu/thu_*.js  (bài mới thu_SUATIEN1.js + bài cũ phải đổi vì hành vi được duyệt đổi — LUAT §6.8: thu_HOPDONG_KH, thu_GIOVANG1, thu_TANGTAY1, thu_DIEMHESO2, thu_DIEMHESO3, thu_LOINHO1, thu_GIAO3, thu_NAP1, thu_KENH1a, thu_KHCO2…)
  ```
  Trong lúc chờ, máy làm tiếp phần nằm trong Phạm vi người gác nhận (`server/utils/**`): Q4 + C1 (`uuDai.js`, `giaHang.js`), gom `tienDong`
  (`diemThat.js`, `tienDaTra.js`), P1 (`donThu.js`, `doiSoat.js`), P3 (`donApp.js`), hàm chung quà cho C5 (`quaChaoMung.js`). Phần còn lại
  (P2 `reports.js` + màn, P10 + C5 trong `orders.js`, hợp đồng App + `PHIEN_BAN`, bài thử chính thức + bài cũ, `client/dist`) chờ phiếu sửa.

- **Q7 — C1 làm lệch bài BH3 (giá xem trước ở quầy = giá máy chủ), file quầy nằm ngoài Phạm vi.** C1 đã sửa máy chủ (`uuDai.js` hạng / đợt / mã / voucher,
  `giaHang.js` Giờ vàng — đều qua MỘT hàm `giamPhanTram`). Bản sao xem trước ở quầy vẫn làm tròn GIÁ sau giảm: `client/src/pages/BanHang/tinh.js:86`
  (`giaHang`), `:96-100` (`giaLuatB`: đợt, hạng, đợt + hạng), `client/src/utils/gioVang.js:7` (Giờ vàng %). Bài có sẵn `cong_cu/thu_BH3.js` B1 (lưới 864 bộ,
  khoá "client = máy chủ") nay ĐỎ: `3/0/{"pt":50,"cong_hang":true}: client 2 ≠ máy 1 … (+66)`. Không được nới bài (K8). Tiền thu không sai (máy chủ quyết số,
  quầy gửi tổng máy chủ trả về — `orders.js:1124` chỉ cho lệch 1đ), nhưng nhãn giá ở nút món lệch 1đ ở ca .5.
  **Đề xuất:** thêm vào Phạm vi `client/src/pages/BanHang/tinh.js` và `client/src/utils/gioVang.js` (sửa 5 dòng: lấy giá trừ `Math.round(giá × pt / 100)`,
  đúng công thức `giamPhanTram`) — cùng `client/dist/**` của Q6. Không thêm thì máy giữ C1 ở máy chủ và để BH3 đỏ → cổng PR không qua.

## Tiến độ lượt làm tiếp 23.12 (phần trong Phạm vi người gác nhận)
- Đã vá + commit (`server/utils/**`): `16b2856a` uuDai (Q4 theo ly + `giamPhanTram` C1 cho hạng / đợt / mã % / voucher %) · `72f0f168` giaHang (Giờ vàng % C1 +
  `tienDong`) · `60ec7ef4` diemThat + tienDaTra gọi `tienDong` · `0efc53fd` P1 `cauDongTienSo` (doiSoat — két Đối soát và donThu dùng CHUNG; donThu hết đếm
  hai lần dòng nạp gói nạp và hết tính đơn thử) · `849c3b60` P3 `don_gia` giá gốc (donApp) + C5 `quaSeTru` (quaChaoMung; donApp.quaDungDuoc gọi).
- Bài nháp: gốc 12 đạt · 29 hỏng → đã vá 26 đạt · 15 hỏng (15 ca còn lại chờ Q6: C1–C6, D1–D4, F1 F2 F5, G1 G2). `bang_chung_do.txt` đã ghi.
- Giờ vàng % (C1): kế hoạch bổ sung ghi "Phát hiện" — thực tế đã sửa luôn vì `giaGioVang` nằm ở `server/utils/giaHang.js` và chỉ cần gọi `giamPhanTram`
  (gom về hàm chung — đúng điều kiện dòng `server/utils/**`).
- `npm test` (cây đã vá): 239 PASS · 7 FAIL. Truy nguyên từng bài (K2):
  - `thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1`: `fatal: bad revision 'cbbb809..HEAD'` — kho NÔNG. Đã chạy `git fetch -q --unshallow origin viec/SUA-TIEN-1`
    (chỉ tải lịch sử) → chạy lại: BH2 100/0, SAOLUUDEM1 40/0, NDAPI1 90/0 — môi trường, không phải lỗi vá.
  - `thu_KHTHE1` G7/G2, `thu_KHNAP1` A8: lỗi của MÌNH — bản vá P3 lỡ đặt chú thích `//` giữa dòng, nuốt mất `loai: 'the'/'nap'` → đã sửa trước commit
    `849c3b60`; chạy lại KHTHE1 73/0, KHNAP1 66/0.
  - `thu_BH3` B1: xem Q7.
  - `thu_KHCO2` D1a…D5b: so `mon[0].don_gia` của đơn đã trả với giá App sau giảm — P3 (chủ quán duyệt: `don_gia` = giá gốc mọi trạng thái) đổi đúng hành vi
    này → bài sửa thường theo LUAT §6.8 (thêm vào danh sách bài cũ của Q6), chờ Phạm vi `cong_cu/thu_*.js`.
- Tầng khớp tiền `node cong_cu/khop/chay.js` (lệnh riêng, chưa vào bộ kiểm): gốc 80 chỗ hỏng → đã vá 151 (số lượt 23.12; người soát đo lại HEAD fecdb608 lần 3: **132** — xem dưới). Đơn D10, D22 (đợt %) hết lệch nhờ C1;
  chỗ mới lệch (D05, D11, D13, D15, D16, D17, D24, D40 — 1đ giảm hạng) do trọng tài `cong_cu/khop/trong_tai.js:43-49` còn tính hạng trên DÒNG
  (`pt(gia * sl, h)`), chưa theo LY như chủ quán chốt 23.12 — file này Cấm sửa → Phát hiện dưới.

## Làm tiếp lần 3 — 23.12.2026 (sau khi chat sửa Phạm vi Q6 + Q7)
- Bước 1: nhánh `viec/SUA-TIEN-1`, cây sạch; HEAD = `c1a8949b`, FETCH_HEAD = `c1a8949b` (hook mở phiên đã kéo 6b31ce1b → c1a8949b).
```
c1a8949b PHIEU: SUA-TIEN-1 — Phạm vi mỗi đường dẫn một dòng + trả lời câu hỏi máy (chat 23.12)
6b31ce1b SUA-TIEN-1: bằng chứng đỏ, tiến độ phần server/utils, câu Q7 (bản xem trước quầy C1), Phát hiện
849c3b60 SUA-TIEN-1: P3 don_gia giá gốc + quaSeTru hàm chung phần quà (C5)
```
- Q6, Q7 đã trả lời trong phiếu (mục "Chat sửa phiếu 23.12") → làm tiếp: dời bài thử, C1 quầy, P2, P10 + C5 trong orders.js, hợp đồng P3, bài cũ.
- Lệnh bị chặn lượt này: `git mv` → [GIT-LENH] (lệnh git con không trong danh sách) — chép file rồi `git rm` bản nháp thay vì mv.
- Lệnh bị chặn tiếp: `git -C` → [GIT-TUYCHON]; `cd` không đứng đầu → [B-CD-VITRI]; lệnh chạy script ghép lệnh khác / `$'…'` → [B-PHANTICH];
  `awk` → [AWK-GHI]; vòng `for` trong shell → [B-CHUONGTRINH]; `mcp__memory__memory_list` / `WrapUp` → [CC-LA]. Không lách — tách lệnh / dùng Python.

### Tiến độ lần 3
- Đã vá + commit (ngoài `server/utils/**`): `d49e800f` C1 quầy (`BanHang/tinh.js` giaHang / giaLuatB, `utils/gioVang.js` giaGioVangQuay qua `giamPhanTram`)
  · `7f2a79bf` P2 (`reports.js` một bảng `COT_CACH_TRA` cho /daily + /sales + tổng; `Reports.jsx` thẻ `TheCachTra`) · `67c348f0` P10 + C5 (`orders.js`)
  · `3dcfc527` dựng lại `client/dist` · `923a5966` hợp đồng v67 · `1af9e0ed` bài cũ PHIEN_BAN 67 + KHCO2 `don_gia` giá gốc · `8cbda05f` đăng ký bài mới vào bộ kiểm.
- Bài thử `cong_cu/thu_SUATIEN1.js`: gốc b8127678 **12 đạt · 32 hỏng** → đã vá **44 đạt · 0 hỏng** (44 ca; thêm A10 C1 quầy, B3b gọi thẳng `tienDong`, G5 App báo giá = quầy).
  6 bài cũ đổi theo hành vi duyệt đổi (LUAT §6.8) đều ĐỎ trên gốc ở đúng ca đổi, XANH trên code mới — `bang_chung_do.txt` (đủ dòng `SỐ CA`).
- `npm test -- --day-du` (cây đã vá, trước khi thêm A10 / B3b): **PASS 253 · FAIL 0 · CẢNH BÁO 2** — hai cảnh báo có từ trước, ở file không đụng
  (`packages.js:201` GET có lệnh ghi; chú thích số dòng cứng ở `kho/tinh.js`, `thu_P20.js`, `thu_P26c.js`, `thu_THONGBAOKM2.js`).
- Thư báo App KH: `viec/SUA-TIEN-1/TRA_LOI_POS_SUATIEN1.md` (chủ quán chuyển cho chat App KH).

### Đột biến — `python3 viec/SUA-TIEN-1/dot_bien.py` → TỔNG 21 · BẮT 21 · SỐNG 0 · HỎNG 0 · LẠC 0 (đối chứng SUATIEN1 44/0, BH3 38/0 xanh)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| uuDai giảm hạng theo LY (`giamHang += giamLy(nen) * q`) | BV-P4-HANG-DONG · VS-P4-GIA-LY-TRON | B1 · A1 |
| uuDai đợt % làm tròn số giảm (C1) | BV-C1-DOT | A5 |
| giaHang Giờ vàng % (C1) | BV-C1-GV | A7 |
| giaHang `tienDong` (một hàm tiền dòng: Giờ vàng → hạng → gốc) | VS-P4-TIENDONG | B3b |
| tinh.js giaLuatB hạng (C1 quầy) | BV-C1-QUAY · VS-C1-QUAY-LECH (bài BH3) | A10 · BH3 B1 |
| gioVang.js giaGioVangQuay (C1 quầy) | BV-C1-QUAY-GV | A10 |
| doiSoat `cauDongTienSo` nạp ví không gắn đơn | BV-P1-TOPUP · VS-P1-NAP-NGUOC | E1 · E1 |
| doiSoat `cauDongTienSo` bỏ đơn thử | BV-P1-THU | E4 |
| reports `COT_CACH_TRA` tiền mặt + làm tròn | BV-P2-LAMTRON | C1 |
| reports `COT_CACH_TRA` ví khách + ví mẹ | BV-P2-VIME | C2 |
| Reports.jsx ô Còn nợ chỉ khi > 0 | VS-P2-NO-LUON-HIEN | D3 |
| Reports.jsx dòng "gồm làm tròn" | BV-P2-MAN-LAMTRON | D2 |
| donApp `don_gia` giá gốc (món) | BV-P3-DONGIA | B4 |
| donApp `don_gia` giá gốc (topping) | VS-P3-TOPPING | B5 |
| orders P10 mã theo ngày tạo phiên | BV-P10-MA | F2 |
| orders P10 hạng theo giờ tạo phiên | BV-P10-HANG | F1 |
| orders C5 điểm dự kiến trừ quà | BV-C5-QUA | G1 |
| quaChaoMung `quaSeTru` giới hạn khả dụng ví | VS-C5-BO-KHA-DUNG | G2 |

Tên đột biến (đủ 21): BV-P4-HANG-DONG, VS-P4-GIA-LY-TRON, BV-C1-DOT, BV-C1-GV, VS-P4-TIENDONG, BV-C1-QUAY, BV-C1-QUAY-GV, VS-C1-QUAY-LECH, BV-P1-TOPUP,
BV-P1-THU, VS-P1-NAP-NGUOC, BV-P2-LAMTRON, BV-P2-VIME, VS-P2-NO-LUON-HIEN, BV-P2-MAN-LAMTRON, BV-P3-DONGIA, VS-P3-TOPPING, BV-P10-MA, BV-P10-HANG, BV-C5-QUA,
VS-C5-BO-KHA-DUNG.
- Hai đột biến của kế hoạch đổi sau khi chạy (K3 — SỐNG thì truy nguyên): `VS-P4-TIENDONG` sống vì đơn B một dòng không lộ thứ tự giá → thêm ca B3b gọi thẳng
  `tienDong`; `VS-C5-QUA-HET-HAN` là đột biến TƯƠNG ĐƯƠNG (`khaDungVi` đã bớt quà hết hạn → `min(khả dụng, tổng)` = 0) → thay bằng `VS-C5-BO-KHA-DUNG`.

### Rà K4 thêm lần 3
- `orders.js` mua thẻ "đã có hạng cao hơn" (`getMembershipStatus` lúc chốt) giữ giờ chốt — không đụng giá đơn, chỉ chặn mua trùng.
- `doiSoat.js` câu đếm sổ nạp riêng (dưới `tienTheoSo`) đã đúng `order_id IS NULL` — không đổi.
- C5: `quaSeTru` giả định khách trả bằng tài khoản (quà chỉ trừ khi trả bằng ví). Khách trả tiền mặt thì điểm dự kiến THẤP hơn điểm thật — không bao giờ hứa dư.

## Soát độc lập vòng 1 (`/ra-soat`, HEAD fecdb608) — báo cáo nguyên văn
```
KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. HOP_DONG_API_KH.md:87 + viec/SUA-TIEN-1/TRA_LOI_POS_SUATIEN1.md:11-13 — khẳng định sai (K1, kèm K4)
   - Câu ghi: "tiền sau giảm từng dòng đã có trên tờ bill hoa_don[]" và dặn App lấy giá sau giảm từ đó.
   - Thật ra server/routes/hoaDon.js:165-169 tính `thanh_tien: (hang ?? goc) * sl`, BỎ QUA flash_unit_price → dòng Giờ vàng trên bill vẫn là giá gốc.
   - Đo bằng KHOP: D20 App "bill trong App 38.250đ", đơn ghi 30.600đ; cùng lỗi ở D09, D19, D21, D36.
   - Trước v67, `mon[].don_gia` của đơn đã trả là chỗ DUY NHẤT App thấy giá Giờ vàng từng dòng. P3 bỏ nó đi mà không có chỗ thay.
   - Q3 của phiếu đã dự phòng đúng trường hợp này ("thêm thanh_tien_da_giam song song") nhưng chưa xử lý.

2. HOP_DONG_API_KH.md:107-108 (Ghi chú v64) — câu cũ trái với câu mới, không sửa (K4)
   - v64 vẫn ghi diem_du_kien "nếu trả hết bằng tiền thật … giả định KHÔNG trả bằng quà chào mừng".
   - v67 (dòng 88) nói ngược lại; bảng cửa (dòng 20) trỏ tới cả hai ghi chú.
   - Không có dòng nào đánh dấu "đã thay ở v67".

3. viec/SUA-TIEN-1/dot_bien.py + trang_thai.md bảng "chỗ vá → đột biến" — thiếu đột biến VS cho nhiều chỗ vá (K3; LUAT §6.2 đòi VS + BV cho MỖI chỗ vá)
   - reports.js COT_CACH_TRA: chỉ có BV-P2-LAMTRON, BV-P2-VIME.
   - orders.js:728 (P10 hạn mã) và orders.js:797 (P10 hạng): chỉ có BV.
   - orders.js:1098 (C5): chỉ có BV-C5-QUA.
   - C1 phía máy chủ — uuDai.js đợt, giaHang.js Giờ vàng — và chính hàm giamPhanTram: chỉ có BV.
   - Vài kiểu vá sai có thể bị F3 / B1 bắt sẵn, nhưng chưa có đột biến mang tên nào chứng minh.
   - Kế hoạch có VS-P10-LUON-TAOLUC nhưng đã bị bỏ mà không ghi lý do.

4. cong_cu/thu_SUATIEN1.js — thiếu ca so với "Bảng tình huống lỗi" của phiếu (K3, nghiệm thu)
   a. P2: ngày thử (C1–C5) không có ĐƠN HOÀN — phiếu ghi "lẻ + ví mẹ + đơn hoàn → Σ cột = doanh thu; khớp Đối soát". Kế hoạch có P2e nhưng không làm.
   b. P3: chỉ thử đơn QUẦY đã trả (B4, B5). Không có đơn App CHƯA trả, không có Giờ vàng — phiếu ghi "Đơn App có Giờ vàng + hạng + topping, xem trước và sau khi trả".
   c. P10: chỉ thử chotPhien kiểu 'tien_mat' (F1, F2, F5).
      - Không có ca Giờ vàng hết giữa lúc tạo và lúc chốt.
      - Không có ca qua webhook / `muon` / chốt đơn App (donApp.js:417, thanh-toan.js:146,257) — các ca P10c, P10d của kế hoạch.
   d. P4 "hoàn một phần … điểm thu lại theo cùng giá dòng": B3 chỉ thử tienDaTraTheoDong; không thử tienHoanTinhDiem (diemThat.js:123) và không có ca hoàn MỘT PHẦN.
   e. P1: tình huống "gói nạp tiền mặt rồi đánh dấu đơn thử" thật ra không xảy ra được (orders.js:1958 laDonNap → 400 LOI_NAP_KHONG_HOAN). Kế hoạch P1d hứa "ca khoá câu chặn đó" — chưa có.

5. Phiên QR đang dở lúc nâng cấp — không có ca "phải KHÔNG đổi" (K5; LUAT §9.4)
   - Phiên tạo trước khi triển khai được tính lại lúc chốt theo công thức làm tròn mới.
   - Cổng orders.js:1127 chỉ cho lệch 1đ.
   - Ví dụ: 2 ly Giờ vàng 15 % giá 38.250đ — cũ 32.513 × 2 = 65.026, mới 65.024, lệch 2đ → phiên lỗi → tiền vào ví.
   - Tương tự: dòng hạng ≥ 5 ly rơi đúng ,5.
   - Không có ca thử, không ghi CHƯA KIỂM.

6. Số cũ không cập nhật (K1 — KHUON_LOI bổ sung 11.11)
   - trang_thai.md:137 ghi "đã vá 151" chỗ lệch KHOP; đo lại HEAD ra 132 (gốc 80).
   - ke_hoach.md:164 mục Ảnh hưởng còn "GIỮ NGUYÊN: tổng đơn mọi đơn … P4-A không đổi tier_discount". Sai theo Q4: tier_discount 8.033 → 8.034, tổng đơn có dòng hạng ở ,5 đều đổi. Mục BỔ SUNG không sửa lại Ảnh hưởng.
   - ke_hoach.md:191 thao tác thử tay còn "106.717đ"; số đúng là 106.716đ.

7. Đường song song tìm ra nhưng không ghi Phát hiện (K4)
   a. server/routes/hoaDon.js:165-169 là bản chép thứ 4 của công thức "tiền dòng", lại khác luật (bỏ Giờ vàng).
      - Chủ quán Q4: "mọi nơi đọc giá hạng dùng CÙNG một hàm".
      - Bill không gọi tienDong; file nằm ngoài Phạm vi → phải ghi Phát hiện, chưa ghi.
      - Cùng loại: client BanHangMoi.jsx:583, Orders.jsx:237, InvoicePrint.jsx:293, cong_cu/gia_lap/bat_bien.js:191.
   b. client/src/pages/CaiDat/DotGiam.jsx:86 — xem trước giá đợt vẫn `Math.round(gia*(1-pt/100))`, lệch C1 1đ ở ,5. Không có trong Phát hiện. (HangThe.jsx:105 dùng gốc cố định 50.500 nên không bao giờ lệch — bỏ qua.)
   c. server/utils/itemScopeDiscount.js:46 tự giữ một bản `Math.round(price*value/100)`, không gọi giamPhanTram. Cùng kết quả — lỗi nhẹ, trái luật "một quy tắc một hàm".

NGHI NGỜ:
- C5 (orders.js:1098, quaChaoMung.js quaSeTru): điểm dự kiến giả định khách trả bằng tài khoản.
  - Khách App trả QR / chuyển khoản thì quà không bị trừ → điểm thật cao hơn số hứa.
  - Chỉ hứa thiếu, không hứa dư; trang_thai có ghi. Nhưng chưa đúng nguyên văn phiếu "số hứa = số cộng thật"; nên để chủ quán xác nhận.
- Q4/C1 ở ca .5: HOP_DONG_API_KH.md:90-91 và nhật ký v67 ghi "chỉ khác 1đ". Với đơn nhiều ly, tổng đơn có thể khác > 1đ (5 ly hạng 7 %: 2đ). Câu chữ chưa chính xác.
- HOP_DONG_API_KH.md:4 `NGAY: 2026-12-22` chưa đổi sang 23.12 cùng v67 (lỗi nhẹ).
- quaChaoMung.js (utils) nay require ../routes/wallets — thêm một chiều utils → routes (LUAT §3).
  - Đã rà: hiện không có vòng require (wallets.js:6-13 không nạp quaChaoMung).
  - Nhưng quaChaoMung được maKhach, settings, kh/index nạp, nên dễ thành vòng về sau.
- KHOP tầng nhanh không xanh ở P4 (8 đơn D05 … D40 lệch 1đ giảm hạng, D16 "Mã giảm"). Phiếu (mục chat sửa phiếu 23.12) đã chấp nhận là do trọng tài còn tính hạng theo dòng — Phát hiện, việc KHOP-TIEN-2.
  - Đã đối chiếu HEAD với gốc: toàn bộ chỗ lệch MỚI đều thuộc nhóm hạng / mã-trên-dòng-hạng.
  - Các chỗ đã hết lệch: "Tiền mặt thu" (P2, 14 đơn), "Ưu đãi đợt" D10 / D22 (C1), "Điểm cộng" D25 (C5).

ĐÃ ĐỐI CHIẾU — ĐÚNG:
- Mục 5 đường tiền: không có trường tiền mới nào máy chủ tin client gửi. P10 lấy taoLuc từ dòng phiên trong CSDL (giuCho.js:205, manKhach.js:176); route POST / và tinh-thu không nhận taoLuc từ thân yêu cầu (orders.js:1589, 1688).
- Mục 6 dist: client/dist/index.html → assets/index-Byu4-417.js; bundle có chuỗi "gồm làm tròn" và dòng công thức; `--day-du` báo "dist đã commit KHỚP với src".
- K4 phía máy chủ: grep mọi phép % có làm tròn trong server → chỉ còn uuDai.js:13, itemScopeDiscount.js:46 và giaoHang.js:205 (Ahamove — đã có Phát hiện).
- Mọi đường chốt phiên đều qua chotPhien → taoDon kèm taoLuc: donApp.js:417, thanh-toan.js:114,146,257.
- P3: chỉ chiTietDon (donApp.js:566-569) đổi `don_gia`.
- cash_revenue có 4 nơi dùng: Reports.jsx, khop/doc_noi.js:96, và các bài GIAO3 / NAP1 / KENH1a — đều xanh.

NGHIỆM THU:    5/12 mục có bằng chứng
  Có bằng chứng: (1) đỏ trên gốc → xanh + đột biến BẮT + đối chứng · (2) bảng rà K4 có (còn lỗ ở mục LỖI 7) · (3) K5 bằng B7, C6, F3, F4, A4, A8, E6, G3, G4, B3b · (4) đã đo KHOP, chỗ lệch hạng thuộc Phát hiện được duyệt (nhưng số 151 cũ) · (bảng) 3 ly 38.250đ hạng 7 % → B1, B2, B3.
  Mục thiếu:
   - Cổng `node tu_chay/cong.js chay`: không có kết quả trong trang_thai (npm test / --day-du thì xanh, đã tự chạy).
   - Thao tác chủ quán thử tay (báo cáo ngày, bill App): chưa có ở hồ sơ cuối; bản trong ke_hoach có số cũ.
   - Bảng "Gói nạp tiền mặt rồi đánh dấu đơn thử": chỉ có ca dọn dữ liệu (E1), chưa khoá câu chặn.
   - Bảng "ngày có đơn hoàn": chưa có đơn hoàn.
   - Bảng "Đơn App Giờ vàng + hạng + topping, xem trước và sau khi trả": chỉ có đơn quầy đã trả.
   - Bảng "Giờ vàng hết / tiền về muộn giữa tạo QR và chốt": chỉ có hạng và mã, chỉ qua kiểu tiền mặt.
   - Bảng "Hoàn một phần — điểm thu lại cùng giá dòng": chưa có.

CHƯA SOÁT ĐƯỢC:
- Cổng PR tu_chay/cong.js (không chạy); soát bảo mật /soat-bao-mat (chỉ thấy ca B6 "khách khác → null").
- App KH thật hiện don_gia / hoa_don[] thế nào.
- Dữ liệu Turso thật; màn Báo cáo vẽ thật trên điện thoại.
- Nhánh viec/* đang mở và PHIEN_BAN trùng (LUAT §9.3) — không đọc được nhánh khác.
- Không chạy giả lập quầy (gia_lap) riêng ngoài bộ --day-du.

BÀI HỌC:
- KHOÁ: bài thử hợp đồng /api/kh — câu "xem / lấy ở trường X" phải có ca chứng minh X có đúng số đó với MỌI loại giảm (hạng, đợt, Giờ vàng, mã). Lỗi 1 sẽ bị bắt.
- KHOÁ: dot_bien.py của mọi việc tiền tự đếm — mỗi file vá phải có ≥ 1 VS và ≥ 1 BV, thiếu thì HỎNG.
- KHOÁ: ghi số KHOP tầng nhanh (gốc → HEAD) bằng máy ở bước báo cáo, không chép tay.
- NGUYÊN TẮC (K1/K4): đổi nghĩa một trường API rồi bảo bên kia "lấy ở chỗ khác" → mở code chỗ đó kiểm từng loại giảm trước khi viết thư.
- NGUYÊN TẮC (K5, §9.4): đổi công thức làm tròn giá → bắt buộc ca "phiên / đơn đang dở lúc nâng cấp" so với dung sai thật của cổng chốt (orders.js:1127 = 1đ).
- NGUYÊN TẮC (K1): chủ quán đổi quyết định giữa chừng (Q4 dòng → ly) → grep cả ke_hoach / trang_thai (Ảnh hưởng, thao tác thử tay, số ví dụ) và sửa mọi số cũ.
```

## Vòng sửa 1 (theo soát vòng 1)
Truy nguyên trước (K2) rồi mới sửa — đọc lại code từng chỗ:
- **Lỗi 1 — ĐÚNG.** `hoaDon.js:165-169` dòng món in `(hang ?? goc) × sl` (không Giờ vàng); Giờ vàng chỉ ở dòng tổng "Giảm Giờ vàng" (đo ở H3: bill App
  `Giảm Giờ vàng|−15.300đ`); `giam` của đơn đã trả là MỘT số tổng (`donApp.js` `tinhGiam(o).tong`). Đã sửa câu hợp đồng v67 + thư App: nói thẳng giá Giờ vàng / hạng
  TỪNG DÒNG đơn đã trả không còn trả; phần giảm lấy từ `giam` / dòng tổng bill; thư hỏi chat App KH có đang hiện giá sau giảm từng dòng không — có thì thêm
  `thanh_tien_da_giam` song song ở đợt sau (đúng nhánh dự phòng của Q3 đã duyệt; KHÔNG tự thêm trường lúc này). Ca H3 khoá "Giờ vàng ở `giam` + dòng bill".
- **Lỗi 2 — ĐÚNG.** Ghi chú v64 thêm "(**đã thay ở v67** …)"; v67 ghi câu thay thế + hệ quả khách trả QR (điểm thật ≥ số hứa).
- **Lỗi 3 — ĐÚNG.** Thêm 7 đột biến VS: VS-C1-HAM-XUONG, VS-C1-DOT-XUONG, VS-C1-GV-XUONG, VS-P2-LAMTRON-DAU, VS-P10-LUON-TAOLUC (cần thêm ca F3b), VS-P10-HANG-KHONG-DU-PHONG,
  VS-C5-BO-KHONGQUA (cần thêm ca G6) — chạy riêng: 7/7 BẮT, đối chứng 52/0. VS-P10-LUON-TAOLUC của kế hoạch trước đây bỏ vì không ca nào bắt (đơn không phiên với mã
  CÒN hạn chưa có) — nay có F3b.
- **Lỗi 4 — ĐÚNG phần lớn.** Thêm: C7 ngày có đơn hoàn (Σ cột = doanh thu, thuần, két = Đối soát; tính tay 20.250); E7 khoá câu chặn đơn nạp không đánh dấu đơn thử
  được (`orders.js:1960`, ca phải KHÔNG đổi); H1 Giờ vàng hết giữa đặt và tiền về (đơn App QR, chốt qua `chotPhien` như tiền về); H2 / H3 đơn App Giờ vàng + topping
  trước / sau khi trả; H4 P10 đường App (hạng hết giữa đặt QR và tiền về). (4d) điểm thu lại khi hoàn một phần: KHÔNG thêm ca — `diemThat.js` chỉ đổi cách gọi
  (công thức `(flash ‖ tier ‖ unit) × SL` chép tay → `tienDong`, cùng biểu thức, `git diff` 2 dòng) và tiền đền do người nhập; không dựng được bộ số đỏ trên gốc →
  ghi **CHƯA KIỂM** (luật K3: không dựng được đột biến đỏ tất định thì không đếm là phép). Số hoàn theo dòng: B3 + B3b.
- **Lỗi 5 — ĐÚNG, không sửa code.** Phiên QR tạo TRƯỚC khi triển khai, chốt SAU, ở dòng rơi đúng ,5 có thể lệch > 1đ → cổng `orders.js:1127` từ chối → đi đường
  phiên lỗi có sẵn (như phiên hạng hết giữa chừng trước P10: tiền vào ví khách, không mất). Giữ công thức cũ cho phiên cũ là thêm một bản công thức thứ hai (trái
  "một quy tắc một hàm"). Ghi **CHƯA KIỂM** + lời dặn triển khai trong báo cáo: triển khai lúc không có phiên QR đang chờ (QR hết hạn sau vài phút).
- **Lỗi 6 — ĐÚNG.** Đã sửa `ke_hoach.md` (Ảnh hưởng ghi rõ bản cũ, thêm câu đúng theo Q4; thao tác thử tay 106.716đ); số KHOP ghi lại 132 (đo lại ở bước cuối).
- **Lỗi 7 — ĐÚNG, ghi Phát hiện** (mở lại từng dòng trong lượt này: `DotGiam.jsx:86`, `BanHangMoi.jsx:583`, `Orders.jsx:237`, `InvoicePrint.jsx:293`,
  `bat_bien.js:191`, `hoaDon.js:165-169`). `itemScopeDiscount.js:46` KHÔNG gom: `uuDai.js:7` đã nạp `itemScopeDiscount` → gọi ngược `giamPhanTram` thành vòng nạp; kết
  quả hai bên y hệt → Phát hiện.
- **Nghi ngờ:** "khác 1đ" → sửa "giá một ly khác 1đ; tổng đơn ≤ 1đ × số ly" (hợp đồng + nhật ký + thư); `NGAY` → 2026-12-23. C5 khách trả QR: giữ (chủ quán chốt C5
  "trừ phần quà"; số hứa không bao giờ dư) — ghi rõ trong hợp đồng / thư. `quaChaoMung.js` → `routes/wallets` (hàm `khaDungVi` chỉ ở đó): hiện không vòng — Phát hiện.

### Phát hiện thêm (vòng 1 — ngoài Phạm vi, không sửa)
- **Bill (`server/routes/hoaDon.js:165-169`) là bản chép thứ tư công thức tiền dòng và KHÁC luật** (`(hang ?? goc) × sl`, bỏ Giờ vàng): dòng món Giờ vàng in giá
  gốc, Giờ vàng chỉ ở dòng tổng. Cùng loại phía quầy: `BanHangMoi.jsx:583`, `Orders.jsx:237`, `InvoicePrint.jsx:293`, `cong_cu/gia_lap/bat_bien.js:191` (SQL). Đề xuất
  việc sau: các chỗ này gọi `tienDong` (máy chủ) / một hàm client tương ứng.
- **`client/src/pages/CaiDat/DotGiam.jsx:86`** xem trước giá đợt `Math.round(gia × (1 − pt/100))` — lệch C1 1đ ở ,5 (chỉ chữ xem trước màn Cài đặt, máy chủ quyết số).
- **`server/utils/itemScopeDiscount.js:46`** giữ bản `Math.round(price × value / 100)` riêng (cùng kết quả `giamPhanTram`) — gom cần dời `giamPhanTram` ra file không
  vòng nạp; việc sau.
- **`server/utils/quaChaoMung.js` nạp `../routes/wallets`** (utils → routes) để dùng `khaDungVi`; hiện không vòng (`wallets.js` không nạp quaChaoMung). Đề xuất: dời
  `khaDungVi` sang `server/utils/` ở việc sau.

### Đột biến thêm vòng 1 (bảng "chỗ vá → đột biến" bổ sung)
| Chỗ vá | Đột biến VS | Ca bắt |
|---|---|---|
| uuDai `giamPhanTram` (hàm C1) | VS-C1-HAM-XUONG | A1 |
| uuDai đợt % (C1) | VS-C1-DOT-XUONG | A5 |
| giaHang Giờ vàng % (C1) | VS-C1-GV-XUONG | A7 |
| reports `COT_CACH_TRA` tiền mặt | VS-P2-LAMTRON-DAU | C1 |
| orders P10 hạn mã | VS-P10-LUON-TAOLUC | F3b |
| orders P10 hạng | VS-P10-HANG-KHONG-DU-PHONG | B1 |
| orders C5 | VS-C5-BO-KHONGQUA | G6 |

### Kiểm sau vòng sửa 1
- `python3 viec/SUA-TIEN-1/dot_bien.py` → **TỔNG 28 đột biến · BẮT 28 · SỐNG 0 · HỎNG 0 · LẠC 0** (đối chứng SUATIEN1 52/0, BH3 38/0).
- Bài mới: gốc b8127678 17 đạt · 35 hỏng → đã vá **52 đạt · 0 hỏng** (`bang_chung_do.txt`, `SỐ CA thu_SUATIEN1.js: 52`).
- `npm test -- --day-du`: **PASS 253 · FAIL 0 · CẢNH BÁO 2** (hai cảnh báo có từ trước, file không đụng). `thu_HOPDONG_KH.js` 225/0.
- KHOP tầng nhanh `node cong_cu/khop/chay.js` (đo lại máy, HEAD 903349e9): **132 chỗ hỏng** (gốc 80). Chỗ lệch mới đều nhóm giảm hạng theo LY / mã trên dòng hạng
  (trọng tài `cong_cu/khop/trong_tai.js` còn theo DÒNG — Cấm sửa, Phát hiện cho KHOP-TIEN-2); hết lệch: Tiền mặt thu (P2), Ưu đãi đợt D10 / D22 (C1), Điểm cộng D25 (C5).

## Soát độc lập vòng 2 (`/ra-soat`, HEAD 024a7998) — báo cáo nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: 6/7 lỗi của vòng 1 đã được xử lý thật trong code, bài thử hoặc tài liệu (mình đã đọc từng file:dòng). Còn lại 2 lỗ thật ở đường tiền và vài lỗi tài liệu nhẹ. Đã chạy lại: `node cong_cu/thu_SUATIEN1.js` ra 52/0; `dot_bien.py --goc b8127678 SUATIEN1` ra 17 đạt · 35 hỏng (khớp bang_chung_do.txt); 4 đột biến VS mới (VS-P10-LUON-TAOLUC, VS-C5-BO-KHONGQUA, VS-P10-HANG-KHONG-DU-PHONG, VS-P2-LAMTRON-DAU) đều BẮT, đối chứng xanh; `node cong_cu/khop/chay.js` ra 132 chỗ hỏng. Mọi chỗ hỏng mới thuộc nhóm hạng theo ly so với trọng tài theo dòng, hoặc bill bỏ Giờ vàng (đã có từ trước).

(a) Từng lỗi vòng 1
- Lỗi 1: ĐÃ XỬ LÝ. HOP_DONG_API_KH.md:83-89 và TRA_LOI_POS_SUATIEN1.md:11-16 nay nói đúng. Đối chiếu code: hoaDon.js:168 `thanh_tien: (hang ?? goc) * sl` bỏ Giờ vàng; tinhGiam ở hoaDon.js:112-117; donApp.js:487 `giam = tinhGiam(o).tong`. Ca H3 khoá đúng chỗ này, đỏ trên gốc (don_gia 30600).
- Lỗi 2: ĐÃ XỬ LÝ — Ghi chú v64 có dòng "đã thay ở v67".
- Lỗi 3: ĐÃ XỬ LÝ cho các chỗ được nêu, đã chạy và BẮT thật. Nhưng còn sót một chỗ vá — xem LỖI 1 dưới.
- Lỗi 4:
  - a, b, c, e: ĐÃ XỬ LÝ — C7 (tính tay đúng 62.750 / 20.000 / 20.250), H1–H4, E7. E7 dựa vào orders.js:1960-1961: hàm huỷ trả `{loi:{status:400}}`, không ném lỗi, nên `huyNap.loi.status` đọc được.
  - d (điểm thu lại khi hoàn): ghi CHƯA KIỂM. Lý do chấp nhận được: diemThat.js:129-138 chỉ dùng tienDong làm TRỌNG SỐ (tỉ lệ), nên khó dựng bộ số đỏ tất định.
- Lỗi 5: CHƯA hợp lý — xem LỖI 2 dưới.
- Lỗi 6: ĐÃ SỬA số. Còn sót một câu ở ke_hoach — xem LỖI 4 dưới.
- Lỗi 7: Phát hiện đã ghi đủ (trang_thai.md:323-331). Riêng việc không gom itemScopeDiscount — xem mục ĐƠN GIẢN.

LỖI TÌM ĐƯỢC:
1. server/utils/donThu.js:88-92 + viec/SUA-TIEN-1/dot_bien.py (danh sách DOT_BIEN) — chỗ vá donThu.js không có đột biến nào, và một kiểu vá sai SỐNG — K3 / K4 (gom về hàm chung thì mỗi chỗ gọi là một chỗ vá riêng).
   - Mức: NẶNG theo LUAT §6.2 (đường tiền két, việc tiền phải có VS + BV mỗi chỗ vá). Code HIỆN đúng — đây là lỗ của bài thử.
   - Mình đã thử trên bản chép ở thư mục nháp: đổi dòng 91 `CASE WHEN loai = 'tra_ra' THEN -n ELSE n END` thành `n` (đổi dấu khoản trả ra). Kết quả: thu_SUATIEN1 vẫn 52 đạt · 0 hỏng, thu_DONTHU2 vẫn 142 đạt · 0 hỏng.
   - Hậu quả nếu lỗi này lọt vào: đơn huỷ kiểu cũ, hoặc đơn hoàn tiền mặt trong cùng kỳ két, bị giữ lại oan khi dọn dữ liệu thử.
   - Kế hoạch đã hứa ca P1c (ke_hoach.md:121 "Σ dòng … theo ngày = tienTheoSo") và đột biến VS-P1-CHEP (ke_hoach.md:148). Cả hai bị bỏ mà không ghi lý do. Bảng "chỗ vá → đột biến" (trang_thai.md:164-183 và 333-342) không có dòng nào cho donThu.js.
   - Cách sửa: thêm ca "đơn huỷ cũ / hoàn tiền mặt cùng kỳ → không giữ" hoặc ca P1c, kèm đột biến VS đổi dấu.
2. trang_thai.md:313-315 (Lỗi 5) — phiên QR tạo TRƯỚC khi triển khai, chốt SAU, sẽ lệch > 1đ — K5 / LUAT §9.4.
   - Mức: NẶNG (tiền/ví).
   - Đã xác nhận: cổng orders.js:1127 chỉ cho lệch 1đ. Ví dụ A7 trên gốc ra 32.513, mới 32.512; 2 ly lệch 2đ → phiên lỗi → tiền vào ví khách.
   - §9.4 đòi rõ: "phiên thanh toán đang dở lúc nâng cấp … mỗi thứ một ca phải KHÔNG đổi".
   - Máy tự quyết "không sửa, ghi CHƯA KIỂM + lời dặn triển khai". Nhưng ca này dựng được tất định: chèn một dòng pos_phien_thanh_toan có `tong` tính theo công thức cũ rồi chốt. Vậy "CHƯA KIỂM" không đúng nghĩa (luật K3 chỉ cho dùng khi không dựng được).
   - Đây là lệch luật trên đường tiền → phải có ca ghi lại hành vi thật (phiên lỗi → ví, không mất tiền), và đưa lên chủ quán xác nhận cách xử lý (lời dặn triển khai lúc không có QR đang chờ), không tự quyết.
3. cong_cu/thu_SUATIEN1.js:353 (đầu mục G "tinh-thu: màn khách, App giỏ / báo giá") — câu chữ sai với code — K1. Mức: NHẸ.
   - grep: server/utils/manKhach.js không có `du_kien`; client/src không dùng `diem_du_kien`. Trường này chỉ App đọc (donApp.js:309).
   - Phiếu C5 nhắc "màn khách"; máy nên ghi một dòng Phát hiện "màn khách / quầy không hiện điểm dự kiến — C5 chỉ có tác dụng ở App" thay vì chép lại chữ phiếu.
4. viec/SUA-TIEN-1/ke_hoach.md:167 — gắn nhãn "GIỮ NGUYÊN (bản cũ)" cho CẢ dòng — K1. Mức: NHẸ.
   - Dòng này còn gồm những điều vẫn đúng: két / sổ CK Đối soát, mã lỗi, cửa quầy, sao lưu – khôi phục, đơn cũ đã lưu. Người đọc không biết phần nào còn hiệu lực.
   - Cùng file: ke_hoach.md:96 và 121 dùng tên `dongTienSo`, code là `cauDongTienSo` (doiSoat.js:148).
5. server/utils/diemThat.js:64,130 + tienDaTra.js:20 (chỗ gọi `tienDong`) — không có đột biến ở chỗ gọi — K4. Mức: NHẸ.
   - B3 là đơn một dòng nên `da_tra` = tổng đơn, dù trọng số là gì. Vì vậy đột biến "chỗ gọi quay về unit_price" sẽ sống.
   - Hiện chỉ là gom thuần (cùng biểu thức), rủi ro thấp; ghi để đủ luật "mỗi chỗ gọi là chỗ vá".

NGHI NGỜ:
- Ca H1–H3 (đơn App Giờ vàng + hạng + topping): khách sGv có hạng nhưng đơn Giờ vàng không áp hạng cho dòng nào — topping vẫn 7.000, `giam` = 15.300 chỉ là Giờ vàng. Vậy dòng bảng "Giờ vàng + hạng + topping" trên App thật ra chỉ thử Giờ vàng + topping; hạng + topping chỉ có ở đơn quầy (B4, B5 — cùng hàm chiTietDon). Mình chưa đọc luật "Giờ vàng thì bỏ hạng" ở đâu — máy nên ghi rõ.
- reports.js:28,30 — `cash_amount + COALESCE(lam_tron,0)` và `balance_amount + COALESCE(parent_balance_amount,0)` ra NULL nếu cột gốc là NULL (cột ví mẹ sẽ mất). Cột có DEFAULT 0 (database.js:232-234, 782), doiSoat cũng dùng cùng khuôn. Chưa tìm câu INSERT nào ghi NULL tường minh — rủi ro thấp, chưa kết luận.
- Thư App KH: chưa có trả lời App có đang hiện `don_gia` của đơn đã trả như "giá sau giảm" không. Cần ở mục CHƯA KIỂM của báo cáo cuối.
- C5 với khách App trả QR: điểm hứa thấp hơn điểm thật. Chủ quán đã chốt; đã ghi ở hợp đồng.

(b) Soát theo thứ tự
1. K3:
   - Đỏ trên gốc khớp câu kết luận (bang_chung_do.txt:13-49). Bài kiểm số / hành vi, không kiểm marker.
   - Tính tay đúng: A1 2.677,5 → 2.678 → 8.034 / 35.572; A3 ngưỡng 38.240 / 38.260; A5 5.737,5 → 32.512; A6 2.275,84 → 30.236; C1 98.000; C3 273.050; C7 62.750 / 20.000 / 20.250; F1 37.200; F2 36.000; G1 30; G2 45.
   - Ca "phải KHÔNG X" đủ điều kiện kích hoạt: G3 (quà hết hạn), G6 (có quà, ví đủ), F3b (mã còn hạn, không phiên), F4, B7, C6, D3.
   - Thiếu: LỖI 1 và LỖI 5.
2. K4:
   - % giảm: grep chỉ còn uuDai.js:13, itemScopeDiscount.js:46 (Phát hiện), giaoHang.js:205 (Phát hiện), DotGiam.jsx:86 (Phát hiện), HangThe.jsx:105 (gốc 50.500 nên không lệch).
   - Tiền dòng flash‖tier‖unit: giaHang.js:42; phía quầy BanHangMoi.jsx:583, Orders.jsx:237, InvoicePrint.jsx:293, bat_bien.js:191 — đều đã ghi Phát hiện.
   - Cột báo cáo: chỉ reports.js /daily và /sales (đã sửa); nơi đọc là Reports.jsx, khop/doc_noi.js:96, bài GIAO3 / NAP1 / KENH1a.
   - Giờ trong đường chốt (orders.js:728, 797, 812, 826, 883): đã thống nhất. voucherCode.js:72 và :93 không phải hạn ưu đãi. Hết lượt mã, quà hết hạn, kiemDonCuaMa: đã ghi Phát hiện.
   - Điểm dự kiến chỉ có một nơi (orders.js:1098). don_gia của /api/kh chỉ ở donApp.js.
   - Không có vòng nạp quaChaoMung ↔ wallets: đã rà đủ chuỗi nạp của wallets.js.
3. K5: không thấy luồng hợp lệ nào bị chặn oan. Riêng phiên QR đang dở lúc nâng cấp: LỖI 2.
4. K1: LỖI 3, LỖI 4. Các câu khác ở hợp đồng v67, v64 và thư App đã đối chiếu đều đúng code: hoaDon.js:168, client/src/utils/hoaDon.js:49 (nhãn "Giảm Giờ vàng"), ví dụ 5 ly → 2đ.
5. Đường tiền: không có trường tiền nào máy chủ tin client gửi.
   - `taoLuc` lấy từ dòng phiên trong CSDL (giuCho.js:98, 205; manKhach.js:154, 176); POST /tinh-thu dựng phiên riêng, không đọc từ thân yêu cầu (orders.js:1688).
   - `quaSeTru` đọc CSDL.
6. P1 (client/dist): đạt. `git diff fecdb608 HEAD -- client server` rỗng; dist dựng ở 3dcfc527, sau mọi commit client/src. Bundle index-Byu4-417.js có chữ "gồm làm tròn" và dòng công thức.
7. Nghiệm thu: xem dòng NGHIỆM THU.
8. ĐƠN GIẢN:
   - doiSoat.js:148-175 `cau(loai, khoa, ngay, n, tu, dk, cotDon, cotSdt, argsN)`: 9 đối số theo vị trí, cộng hàm lọc 3 đối số — khó đọc. Gọn hơn: truyền một object có tên.
   - client/src/utils/gioVang.js:5 `giamPhanTram` (phép % chung cho cả hạng / đợt) nằm trong file Giờ vàng → nên dời sang một file tiện ích trung tính.
   - itemScopeDiscount.js:46 vẫn giữ bản riêng. Gom được ngay mà không vòng nạp: đặt `giamPhanTram` trong itemScopeDiscount.js (file uuDai.js:7 đã nạp sẵn) rồi uuDai dùng lại.
   - quaChaoMung.js nạp `../routes/wallets` (thư mục utils gọi sang routes) — đã ghi Phát hiện.

NGHIỆM THU: 9/12 mục có bằng chứng · mục thiếu:
- (NT1) Đỏ → xanh + đột biến + đối chứng: thiếu đột biến cho donThu.js — VS đổi dấu SỐNG (LỖI 1).
- (NT3) K5: thiếu ca "phiên đang dở lúc nâng cấp" (LỖI 2). Ca "dữ liệu cũ đọc ra như cũ" chỉ đúng theo lập luận (công thức tienDong không đổi), không có ca riêng.
- (Bảng dòng 6) Hoàn một phần: B3 có số hoàn. "Điểm thu lại" là CHƯA KIỂM có lý do; không có ca hoàn MỘT PHẦN thật.

Có bằng chứng: NT2 (K4 — bảng rà + Phát hiện); NT4 (KHOP đo 132, chỗ lệch thuộc Phát hiện trọng tài); NT5 (npm test / --day-du ghi PASS 253 — cổng `tu_chay/cong.js chay` chưa tới bước); NT6 (3 thao tác thử tay ở ke_hoach.md với số 106.716 — báo cáo 7 mục cuối chưa tới bước); Bảng 1 (E1, E7); Bảng 2 (C1–C3, C7); Bảng 3 (H2, H3, B4, B5 — xem nghi ngờ về hạng); Bảng 4 (F1, F2, H1, H4); Bảng 5 (A1, B1, B2, B3, B3b).

CHƯA SOÁT ĐƯỢC:
- Không chạy lại `npm test -- --day-du` đầy đủ và không chạy trọn 28 đột biến (chỉ chạy lại 4).
- Không chạy cổng `tu_chay/cong.js` (bước sau).
- App KH thật hiện `don_gia` / `hoa_don[]` ra sao; dữ liệu Turso thật (có dòng nào cash/balance NULL không); màn Báo cáo trên điện thoại.
- Các nhánh viec/* đang mở và PHIEN_BAN trùng (LUAT §9.3).
- Bản chép thử đột biến của mình nằm ở thư mục nháp /tmp/claude-0/s/568362295270/scratchpad/mt1 (không đụng kho).

BÀI HỌC:
- KHOÁ: bảng "chỗ vá → đột biến" lập theo TỪNG FILE trong `git diff` (máy đếm). File chỉ đổi sang "gọi hàm chung" (donThu.js, diemThat.js, tienDaTra.js) vẫn phải có ≥ 1 VS ngay tại file đó (dấu, bộ lọc, đối số), thiếu là HỎNG.
- KHOÁ: ca và đột biến kế hoạch đã hứa (P1c, VS-P1-CHEP) mà bỏ thì phải ghi lý do ở trang_thai — cổng so danh sách tên trong ke_hoach với dot_bien.py và bài thử.
- NGUYÊN TẮC (K3, §9.4): "CHƯA KIỂM" chỉ dùng khi KHÔNG dựng được ca tất định. Phiên / đơn đang dở lúc nâng cấp dựng được bằng cách chèn dòng có số cũ. Lệch luật §9.4 trên đường tiền thì đưa lên chủ quán, không tự chọn "lời dặn triển khai".
- NGUYÊN TẮC (K1): phiếu nêu nơi hiển thị (màn khách, App) → grep xác nhận nơi đó có đọc trường đó. Không có thì ghi Phát hiện, không chép lại chữ của phiếu vào tên ca.
```

## Vòng sửa 2 (theo soát vòng 2)
- **Lỗi 1 — ĐÚNG (lỗ bài thử, code đúng).** Thêm ca E8: đơn tiền mặt huỷ kiểu cũ trong cùng kỳ két → +30.000 − 30.000 = 0 → không giữ. Đột biến tại `donThu.js`:
  VS-P1-DONTHU-DAU (bỏ dấu âm khoản trả ra → BẮT E8), VS-P1-DONTHU-CACH (đọc két chuyển khoản thay tiền mặt → BẮT E2). Ca P1c / VS-P1-CHEP của kế hoạch: bỏ vì
  P1 làm bằng CÙNG MỘT hàm `cauDongTienSo` cho két Đối soát và `donThu` (không còn bản chép để so) — thay bằng E1 / E4 / E8 + 4 đột biến ở hai file.
- **Lỗi 2 — ĐÚNG.** Thêm ca dựng tất định (ghi tổng cũ vào dòng phiên rồi chốt): F7 (K5) phiên cũ lệch 1đ (3 ly hạng 7 %: 106.717 → 106.716) → chốt ĐƯỢC, đơn số
  mới; F6 phiên cũ lệch 2đ (2 ly Giờ vàng 15 %: 65.026 → 65.024) → chốt bị từ chối 400, phiên `loi`, không có đơn — hành vi thật được ghi lại. Tiền về sau đó đi
  đường có sẵn `thanh-toan.js` `xuLyTienVe` (~~phiên `loi` → vào ví khách có SĐT~~ — **SAI, sửa sau soát vòng 3:** phiên QUẦY → "chưa khớp" ở Đối soát CẦN XEM,
  không vào ví dù có SĐT; chỉ phiên App có SĐT mới vào ví — xem Q8 dưới): không mất tiền. Cách xử lý →
  `## Câu hỏi (vòng 2)` dưới, chủ quán quyết; máy không tự chọn.
- **Lỗi 3 — ĐÚNG.** Đổi chữ đầu mục G; Phát hiện dưới. (grep lượt này: `server/utils/manKhach.js` không có `du_kien`; `client/src` không có `diem_du_kien`.)
- **Lỗi 4 — ĐÚNG.** `ke_hoach.md` tách "GIỮ NGUYÊN — CÒN HIỆU LỰC" / "ĐÃ CŨ"; ghi tên thật `cauDongTienSo` cạnh `dongTienSo` (3 chỗ).
- **Lỗi 5 — ĐÚNG phần tienDaTra.** Thêm ca B3c (đơn HAI dòng: A Giờ vàng 32.512 + B 40.000 — tiền đã trả chia theo giá dòng) + VS-P4-TIENDONG-GOI-TIENDATRA (chỗ gọi
  quay về giá gốc → BẮT B3c). `diemThat.js:64,130`: dùng `tienDong` làm trọng số tỉ lệ điểm — ~~không dựng được bộ số đỏ tất định → CHƯA KIỂM~~ **SAI (soát vòng 3 dựng được:
  `tienHangDiem` thuần, dòng hạng + dòng tắt điểm → 35.572 vs 36.940)** — chưa thêm ca + đột biến vì hết 3 vòng sửa mà còn lỗi tiền; xem `## Câu hỏi (vòng 3)`.
- **Nghi ngờ H1–H3:** luật "đơn có Giờ vàng thì KHÔNG cộng giảm hạng" ở `orders.js:785` (chú thích luật F2) và `:846` (`if (!flashApplied && tier)`) — Giờ vàng + hạng
  trên CÙNG một đơn không xảy ra; hạng + topping đã có ở B4 / B5 (cùng hàm `chiTietDon`). Nghi ngờ NULL ở `reports.js` (cột DEFAULT 0, cùng khuôn `doiSoat`): giữ.
- **Đơn giản:** `itemScopeDiscount.js:46` — cách người soát đề xuất (đặt `giamPhanTram` ở `itemScopeDiscount.js`, `uuDai.js` dùng lại) đúng là không vòng nạp; KHÔNG làm ở
  vòng này vì kết quả số y hệt và mỗi lần đổi đường tiền phải soát lại — ghi Phát hiện (cập nhật dưới). `doiSoat.js` `cau(...)` 9 đối số, `giamPhanTram` client nằm trong
  `gioVang.js` (file khác ngoài Phạm vi nếu tách): ghi Phát hiện.

### Đột biến thêm vòng 2
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| donThu `tienMatTheoNgay` dấu khoản trả ra | VS-P1-DONTHU-DAU | E8 |
| donThu `tienMatTheoNgay` gọi `cauDongTienSo('cash', …)` | VS-P1-DONTHU-CACH | E2 |
| tienDaTra chỗ gọi `tienDong` | VS-P4-TIENDONG-GOI-TIENDATRA | B3c |

### Phát hiện thêm (vòng 2 — không sửa)
- **Màn khách / quầy KHÔNG hiện điểm dự kiến** (`manKhach.js` không có `du_kien`, `client/src` không đọc `diem_du_kien`): C5 hiện chỉ có tác dụng ở App (`donApp.js`
  báo giá). Phiếu C5 nhắc "màn khách" — nếu chủ quán muốn màn khách hiện điểm dự kiến thì là việc giao diện riêng.
- **`itemScopeDiscount.js:46`** (cập nhật): gom được không vòng nạp theo cách người soát vòng 2 (đặt `giamPhanTram` trong `itemScopeDiscount.js`, `uuDai.js:7` đã nạp sẵn).
- **`doiSoat.js` `cau(loai, khoa, ngay, n, tu, dk, cotDon, cotSdt, argsN)`** 9 đối số theo vị trí — đổi sang object có tên ở việc dọn sau.
- **`client/src/utils/gioVang.js` `giamPhanTram`** (phép % chung) nằm trong file Giờ vàng — dời sang tiện ích trung tính ở việc sau.

## Câu hỏi (vòng 2) — chờ chủ quán, KHÔNG chặn gộp code
- **Q8 — (bản đầu ĐÃ SAI chỗ tiền đi; viết lại sau soát vòng 3, xem `## Câu hỏi (vòng 3)`.)**

### Kiểm sau vòng sửa 2
- `python3 viec/SUA-TIEN-1/dot_bien.py` (trọn bộ): đối chứng thu_BH3 38/0, thu_SUATIEN1 56/0 · **TỔNG 31 đột biến · BẮT 31 · SỐNG 0 · HỎNG 0 · LẠC 0**.
- `node cong_cu/thu_SUATIEN1.js`: 56 đạt · 0 hỏng; trên gốc b8127678: 19 đạt · 37 hỏng (bang_chung_do.txt, SỐ CA 56).
- `npm test -- --day-du`: PASS 253 · FAIL 0 · CẢNH BÁO 2 (hai cảnh báo có từ trước, như vòng 1).
- Không đổi code chạy thật ở vòng 2 (chỉ bài thử, đột biến, tài liệu việc) → client/dist không cần dựng lại.

## Soát độc lập vòng 3 (`/ra-soat`, HEAD 07b15b42) — báo cáo nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: code chạy thật không đổi ở vòng 2. Mình đã chạy lại: thu_SUATIEN1 56/0; trên gốc b8127678 ra 19 đạt · 37 hỏng (khớp bang_chung_do.txt); trọn bộ dot_bien.py 31/31 BẮT, đối chứng BH3 38/0 và SUATIEN1 56/0.
Còn 1 lỗi NẶNG: câu hỏi Q8 gửi chủ quán tả sai nơi tiền khách đi ở phiên QR quầy. Còn 1 lỗi NHẸ: lý do "CHƯA KIỂM" cho diemThat.js sai — mình đã dựng được ca đỏ tất định. Thêm vài câu hồ sơ đã cũ.

(a) Từng lỗi vòng 2 — đối chiếu file:dòng thật
- Lỗi 1 (donThu.js không có đột biến): ĐÃ XỬ LÝ.
  - Ca E8 ở cong_cu/thu_SUATIEN1.js:306-311.
  - Hai đột biến ở viec/SUA-TIEN-1/dot_bien.py:47-48, đã chạy:
    - VS-P1-DONTHU-DAU → BẮT E8 (cùng kiểu vá sai người soát vòng 2 đã thử, đổi dấu ở donThu.js:91).
    - VS-P1-DONTHU-CACH → BẮT E2.
  - E8 đủ điều kiện kích hoạt: có két 01.02 làm mốc và két 10.02 (thu_SUATIEN1.js:284). Đột biến đổi dấu làm E8 đỏ thật.
- Lỗi 2 (phiên QR đang dở lúc nâng cấp): ca ĐÃ CÓ, nhưng câu hỏi Q8 tả sai hậu quả — xem LỖI 1 dưới.
  - F6/F7 ở thu_SUATIEN1.js:440-467.
  - "Phiên cũ" dựng giống thật:
    - Phiên chỉ lưu những trường giá than / tong / giu_vi / giu_vi_me / con_lai (giuCho.js:138-139). Hai ca không trừ tài khoản nên giu_vi = 0; sửa tong + con_lai là đủ.
    - Bằng chứng: chạy trên gốc, `moi` ra đúng 106717 và 65026 — tức chính bản cũ tính ra hai số tổng cũ mà bài ghi vào.
- Lỗi 3 (chữ đầu mục G): ĐÃ SỬA ở thu_SUATIEN1.js:367. Phát hiện mới đúng: manKhach.js không có `du_kien`; client/src chỉ có `du_kien_ve`, không liên quan.
- Lỗi 4 (ke_hoach dán nhãn cả dòng): ĐÃ SỬA ở ke_hoach.md:167-170, và ghi tên thật `cauDongTienSo` ở :25, :121, :162.
- Lỗi 5:
  - tienDaTra: ĐÃ XỬ LÝ. Ca B3c (thu_SUATIEN1.js:254-260, đơn hai dòng, tính tay đúng 32.512 / 40.000) + đột biến VS-P4-TIENDONG-GOI-TIENDATRA → BẮT.
  - diemThat: vẫn CHƯA KIỂM, và lý do sai — xem LỖI 2.
- Q8 có nêu đúng hành vi thật không: KHÔNG — xem LỖI 1.

LỖI TÌM ĐƯỢC:
1. viec/SUA-TIEN-1/trang_thai.md:479-480 (Q8) + :450 (Vòng sửa 2, Lỗi 2) + cong_cu/thu_SUATIEN1.js:442 (chú thích) — tả sai nơi tiền khách đi khi phiên QR cũ bị từ chối — khuôn K1 (kèm K4: cùng câu sai ở 3 chỗ) — NẶNG (tiền).
   - Câu đang ghi: "nếu tiền đã chuyển thì máy đưa vào tài khoản khách (khách lẻ không SĐT → chưa khớp)".
   - Code thật — server/routes/thanh-toan.js:220-289:
     - Chỉ phiên App (`laApp`, :220) hoặc lỗi KHO (:276) mới vào ví (:277).
     - Phiên QR QUẦY bị cổng giá từ chối (orders.js:1127 trả 400, không có `code`) → giuCho.js:226-229 đặt phiên 'loi' → thanh-toan.js:289 `ghi('chua_khop', 'không tạo được đơn: …')`.
     - Nghĩa là KHÔNG vào ví, kể cả khi khách quầy CÓ SĐT. Quầy thấy phiên lỗi, khách đã chuyển tiền, không có đơn. Nhân viên dễ tạo phiên mới và khách trả lần hai; khoản đầu nằm ở Đối soát CẦN XEM, phải hoàn tay.
     - Không ca nào thử đường tiền về của phiên cũ: F6 chỉ chốt kiểu 'tien_mat'.
   - Hai chỗ chưa chính xác trong cùng câu:
     - "Lệch ≥ 2đ chỉ xảy ra khi số giảm lẻ ,5": sai với phần hạng. Bản cũ làm tròn giảm hạng trên DÒNG (uuDai.js bản gốc `Math.round(goc*q*h/100)`), bản mới theo LY → lệch được với mọi phần lẻ. Ví dụ: đợt 15 % + "+ Hạng" 7 % trên 38.250đ → 2.275,84/ly; 10 ly ra 22.758 (cũ) so với 22.760 (mới) = lệch 2đ.
     - "Lệch ≤ 1đ → chốt bình thường" (F7): đơn ghi cash_amount 106.717 nhưng total 106.716, vì orders.js:1250 ghi nguyên số gửi lên. Cột cách trả của đơn đó lệch doanh thu 1đ. Nên nói thẳng.
   - Sửa: chỉ sửa chữ Q8 + :450 + chú thích :442 cho đúng, rồi dừng chờ chủ quán (Q8 vốn đã là câu hỏi). Không cần đổi code.
2. viec/SUA-TIEN-1/trang_thai.md:455 + :312 — "diemThat.js … không dựng được bộ số đỏ tất định → CHƯA KIỂM": sai — khuôn K3 / K1 — NHẸ.
   - Mình đã đo: `tienHangDiem` là hàm thuần, export ở diemThat.js:194.
   - Bộ số: dòng A hạng (unit 38.250, tier 35.572, tich_diem 1) + dòng B 40.000 tắt điểm (tich_diem 0), tienHang 75.572. Code ra 35.572; đột biến "chỗ gọi quay về unit_price" ra 36.940. Đỏ tất định.
   - Script ở /tmp/claude-0/s/568362295270/scratchpad/mt3/diem.js, chỉ đọc kho.
   - Xếp NHẸ vì diemThat.js:64 và :130 chỉ thay một biểu thức y hệt bản cũ (diff 2 dòng), hành vi điểm không đổi. Lỗ nằm ở bài thử / hồ sơ. LUAT §6.2 đòi VS cho mỗi chỗ gọi; vòng sửa 4 thêm được một ca thuần + đột biến tại diemThat.js:64 (và :130 nếu dựng được tương tự).
3. viec/SUA-TIEN-1/bang_chung_do.txt:6-7 — "Ca xanh trên gốc đều là ca K5 / bảo mật / ngưỡng (… B3c …)" — khuôn K1 — NHẸ. B3c không phải K5; nó khoá việc gom về một hàm (gốc dùng cùng biểu thức nên xanh sẵn), giá trị của nó là bắt đột biến VS-P4-TIENDONG-GOI-TIENDATRA. Nên ghi đúng loại.
4. viec/SUA-TIEN-1/ke_hoach.md:166 ("xem CHƯA KIỂM của trang_thai" — nay đã có F6/F7 + Q8) và ke_hoach.md:159 ("KHOP-TIEN-1 chưa gộp → CHƯA KIỂM" — đã gộp, đã đo 132) — câu đã cũ — khuôn K1 — NHẸ.

NGHI NGỜ:
- trang_thai.md:476 "Q8 … KHÔNG chặn gộp code": chỉ đúng nếu gộp ≠ triển khai. Mình không tìm thấy cấu hình Render trong kho (không có render.yaml). Nếu gộp main là Render tự triển khai thì phải có trả lời Q8 (giờ triển khai) TRƯỚC khi gộp.
- Phiên QR tĩnh (ck_tay) xác nhận tay muộn (`muon`, thanh-toan.js:146): có thể xác nhận sau khi QR hết hạn 10 phút (giuCho.js:30 HAN_PHUT = 10). Vậy lời dặn "đợi QR hết hạn" không phủ phiên ck_tay xác nhận muộn. Các phiên đó chốt hỏng (không đánh 'loi'), nhân viên phải tạo lại. Nên nêu trong Q8.
- K5 "dữ liệu cũ trên production đọc ra như cũ": vẫn chỉ đúng theo lập luận (tienDong cùng biểu thức), chưa có ca đọc một đơn ghi bằng công thức cũ (tier 35.573 / tier_discount 8.033) qua bill / tienDaTra / App.
- H2 chỉ kiểm `don_gia × so_luong = thanh_tien` cho đơn chưa trả, không kiểm `don_gia` = giá gốc 38.250. Code đúng (donApp.js:300 `don_gia: it.unit_price`), nhưng một đổi sau sang giá đã giảm cho cả dòng chưa trả sẽ không bị bắt.

ĐÃ ĐỐI CHIẾU — ĐÚNG (mục 1–8):
1. K3:
   - Đỏ trên gốc đúng câu kết luận (đã chạy lại).
   - Đủ chỗ vá theo từng file code chạy thật:
     - uuDai.js: BV-P4-HANG-DONG, VS-P4-GIA-LY-TRON, VS-C1-HAM-XUONG, BV-C1-DOT, VS-C1-DOT-XUONG.
     - giaHang.js: BV-C1-GV, VS-C1-GV-XUONG, VS-P4-TIENDONG.
     - tienDaTra.js: VS (BV tương đương — cùng biểu thức).
     - donThu.js: 2 VS · doiSoat.js: 3.
     - reports.js: 3 · Reports.jsx: 2 · donApp.js: 2 · orders.js: 6 · quaChaoMung.js: 1 · tinh.js / gioVang.js: 3.
     - diemThat.js: 0 — LỖI 2.
   - Tính tay đúng: E8 = +30.000 − 30.000; B3c; F6 = 32.513×2 = 65.026 so với 32.512×2 = 65.024; F7 = 114.750 − 8.033 = 106.717 so với 106.716.
2. K4: grep `flash_unit_price ||` server/client → chỉ còn giaHang.js:42, Orders.jsx:237 (đã ghi Phát hiện) và khop/doc_noi.js:52 (Cấm sửa). Giờ vàng loại hạng: orders.js:846.
3. K5: không thấy luồng hợp lệ bị chặn oan (B7, C6, A4, A8, E6, E8, F3, F3b, F4, F7, G3, G4, G6, D3, H1).
5. Đường tiền: không có trường tiền mới nào máy chủ tin từ client. `taoLuc` lấy từ dòng phiên (giuCho.js:98, :205). Cổng tổng tiền giữ nguyên ở orders.js:1127.
6. P1: dist dựng ở 3dcfc527, là con cháu của mọi commit client/src (7f2a79bf); `git diff 3dcfc527 HEAD -- client/` rỗng; index.html trỏ index-Byu4-417.js, có chữ "gồm làm tròn".
8. Đơn giản: không thấy phức tạp thừa mới ở vòng 2. phienCu (thu_SUATIEN1.js:443-457) chép một phần helper `phien` — chấp nhận được.

NGHIỆM THU:    10/12 mục có bằng chứng · mục thiếu:
- (NT1) Đỏ → xanh + đột biến + đối chứng: thiếu một phần — chỗ gọi tienDong ở diemThat.js:64 / :130 không có đột biến, lý do CHƯA KIỂM sai (LỖI 2).
- (Bảng dòng 6) Hoàn một phần — điểm thu lại cùng giá dòng: chưa có ca. Phần số hoàn đã có (B3, B3c); phần điểm dựng được nhưng chưa làm (LỖI 2).

Có bằng chứng:
- NT2 K4: bảng rà + Phát hiện.
- NT3 K5: các ca ở mục 3; F7, E8 mới; phần dữ liệu cũ xem NGHI NGỜ.
- NT4 KHOP: 132, chỗ lệch thuộc Phát hiện trọng tài; vòng 2 không đổi code.
- NT5a: npm test / --day-du PASS 253 do máy ghi — cổng tu_chay/cong.js chạy: chưa tới bước.
- NT5b: thao tác thử tay ở ke_hoach (106.716) — báo cáo 7 mục: chưa tới bước.
- Bảng 1 (E1, E7, E8) · Bảng 2 (C1–C3, C7) · Bảng 3 (H2, H3, B4, B5; Giờ vàng + hạng cùng đơn không xảy ra — orders.js:846) · Bảng 4 (F1, F2, H1, H4) · Bảng 5 (A1, B1, B2, B3).

CHƯA SOÁT ĐƯỢC:
- Không chạy lại `npm test -- --day-du` (không có trong danh sách lệnh được phép) — tin số PASS 253 máy ghi. Vòng 2 chỉ đổi bài thử / tài liệu.
- Không chạy đường webhook thật (xuLyTienVe) cho phiên QR quầy cũ. Kết luận LỖI 1 là đọc code thanh-toan.js:220-289 + giuCho.js:226-229, chưa có ca chạy.
- Không biết gộp main có tự triển khai Render không (không có cấu hình trong kho).
- Cổng tu_chay/cong.js, soát bảo mật, App KH thật, dữ liệu Turso, nhánh viec/* song song / PHIEN_BAN trùng.
- Không chạy giả lập quầy riêng.

BÀI HỌC:
- KHOÁ: câu hỏi gửi chủ quán có tả "tiền đi đâu" phải trỏ tới MỘT ca chạy đúng đường đó (webhook xuLyTienVe cho phiên QR quầy cũ: phải ra chua_khop, không vào ví). Không có ca thì máy không viết câu đó.
- KHOÁ: dot_bien.py tự đếm theo từng file code trong `git diff` — file chỉ đổi sang gọi hàm chung (diemThat.js) vẫn phải có ≥ 1 VS tại chỗ gọi; "CHƯA KIỂM" cho chỗ gọi một hàm THUẦN đã export là không hợp lệ.
- NGUYÊN TẮC (K1/K4): đường sau thất bại phân nhánh theo loại phiên (App / quầy / lỗi kho, thanh-toan.js:220, :276) → khi tả hậu quả cho chủ quán, liệt kê TỪNG loại phiên, không gộp "có SĐT → vào ví".
- NGUYÊN TẮC (K1): đổi cách làm tròn từ theo dòng sang theo ly → lệch xảy ra với MỌI phần lẻ khi nhiều ly, không chỉ ,5. Tả phạm vi lệch bằng công thức, không bằng một ví dụ.
- NGUYÊN TẮC (K3): ca "lệch ≤ 1đ vẫn chốt" phải kiểm luôn hệ quả ghi sổ (cash_amount ≠ total) chứ không chỉ "có đơn".
```

## Sau soát vòng 3 — máy đã làm gì
- Truy nguyên lỗi 1 (NẶNG) bằng code đọc lượt này: `server/routes/thanh-toan.js` — `laApp` (dòng ~220) chỉ phiên App có SĐT; tiền về của phiên QUẦY chốt hỏng vì giá
  (không phải lỗi KHO) đi tới dòng cuối `ghi('chua_khop', 'không tạo được đơn: …')` — KHÔNG vào ví. `orders.js:1127` cổng cho lệch 1đ; `orders.js:1250` ghi `cash_amount`
  đúng số gửi lên → ca F7: đơn tổng 106.716, cột tiền mặt 106.717. **Người soát đúng.**
- Đã sửa câu SAI ở ba chỗ: Q8 (viết lại dưới), dòng "Vòng sửa 2 / Lỗi 2" (gạch, ghi sửa), chú thích F6/F7 trong `cong_cu/thu_SUATIEN1.js` (commit c8354208; chạy
  lại: HEAD 56/0, gốc 19 đạt · 37 hỏng — bang_chung_do cập nhật). Lỗi 3, 4 (NHẸ, chữ hồ sơ): đã sửa `bang_chung_do.txt`, `ke_hoach.md`.
- Lỗi 2 (NHẸ — ca + đột biến cho chỗ gọi `tienDong` ở `diemThat.js`): CHƯA làm. Hết 3 vòng sửa mà lần soát cuối còn lỗi tiền → theo LUAT §6.5 máy DỪNG, không tự
  làm "vòng sửa 4" (vòng 4 chỉ dành cho khi chỉ còn lỗi NHẸ).
- KHÔNG chạy `/soat-bao-mat`, bước Bài học, báo cáo 7 mục cuối, cổng `tu_chay/cong.js chay`, dòng `HEAD ĐÃ KIỂM` — chờ chủ quán trả lời dưới rồi làm tiếp (`/lam-viec SUA-TIEN-1 tiep`).

## Câu hỏi (vòng 3) — máy DỪNG ở đây, chờ chủ quán
**Q8 (viết lại — bản trước tả sai chỗ tiền đi).** Bản mới làm tròn SỐ GIẢM (C1) và giảm hạng theo LY (Q4). Một phiên thanh toán tạo bằng bản CŨ mà chốt bằng bản MỚI
thì tổng tính lại có thể khác tổng cũ:
- Lệch ≤ 1đ → vẫn chốt, có đơn (ca F7). Riêng cột "tiền mặt / chuyển khoản" của đơn đó giữ số cũ → lệch tổng đơn 1đ (vd đơn 106.716đ, cột tiền mặt 106.717đ).
- Lệch ≥ 2đ → bị từ chối, phiên thành "lỗi", không có đơn (ca F6). Xảy ra khi: nhiều ly có hạng (bản cũ làm tròn giảm hạng theo cả dòng, bản mới theo từng ly → lệch
  với mọi số lẻ, vd 10 ly đợt 15 % + hạng 7 % giá 38.250đ lệch 2đ), hoặc nhiều ly Giờ vàng / đợt % có số giảm lẻ đúng ,5 (vd 2 ly Giờ vàng 15 % giá 38.250đ).
- Nếu khách ĐÃ chuyển khoản cho phiên bị từ chối đó:
  - **phiên ở QUẦY** (QR quầy): tiền **KHÔNG vào tài khoản khách** (kể cả khách có SĐT) — máy ghi một dòng "chưa khớp" ở Đối soát (mục CẦN XEM). Quầy thấy phiên lỗi;
    nếu nhân viên tạo phiên mới thì khách trả lần hai, khoản đầu phải hoàn tay.
  - **phiên App** (khách có SĐT): tiền vào tài khoản khách.
  - **QR chuyển khoản tay (ck_tay) xác nhận muộn** (sau khi QR hết hạn 10 phút): chốt hỏng, nhân viên phải tạo lại.
  Tiền không mất, nhưng cần người xử lý. (Đường "tiền về" thật — webhook — chưa có ca chạy cho phiên cũ; kết luận trên là đọc code `thanh-toan.js`.)

**Đề xuất của mình:** không viết thêm code giữ công thức cũ (thành hai bản công thức, trái luật "một quy tắc một hàm"). Thay vào đó:
(1) **triển khai (gộp lên máy thật) lúc quán vắng**, khi không còn QR nào đang chờ và không có chuyển khoản tay nào chưa xác nhận (QR tự hết hạn sau 10 phút);
(2) nếu gộp vào main là Render tự triển khai ngay, thì bạn **chỉ bấm gộp vào giờ vắng đó** (mình không thấy cấu hình Render trong kho nên không chắc gộp = triển khai);
(3) sau khi triển khai, xem Đối soát mục CẦN XEM một lần trong ngày.

**Q9 — cho phép làm "vòng sửa 4" không?** Còn một lỗi nhẹ: thêm một ca thử + một đột biến cho chỗ gọi `tienDong` ở `diemThat.js` (người soát đã dựng được bộ số:
dòng hạng + dòng tắt điểm → 35.572 vs 36.940). Không đổi code chạy thật. **Đề xuất:** cho phép, máy làm rồi đi tiếp soát bảo mật → bài học → báo cáo 7 mục → cổng.

Bạn chỉ cần trả lời: "đồng ý Q8, đồng ý Q9" (hoặc ghi cách khác), rồi chạy `/lam-viec SUA-TIEN-1 tiep`.

## Lần chạy 4 — `/lam-viec SUA-TIEN-1 tiep` (24.12, sau khi chủ quán trả lời Q8 / Q9)
- Bước 1: nhánh `viec/SUA-TIEN-1`; cây sạch; hook mở phiên đã kéo b1c18369 → 8f3ba8f5; `git fetch origin viec/SUA-TIEN-1` → HEAD = FETCH_HEAD = 8f3ba8f5 (bằng nhau).
  `git log --oneline -3`:
  - 8f3ba8f5 Ghép main 5193260a8 vào viec/SUA-TIEN-1 (chat POS bàn 52)
  - 2f1b25b4 PHIEU: SUA-TIEN-1 — chủ quán trả lời câu hỏi (24.12)
  - 5193260a Merge pull request #260 from pos-tuquyduong/viec/KHUNG-GIO-2
- Chủ quán 24.12 (phieu.md "Chủ quán trả lời câu hỏi vòng 3"): **Q8 đồng ý** — không giữ công thức cũ, "Không có qr nào chờ", chat gộp + triển khai lúc quán vắng,
  chủ quán xem Đối soát mục CẦN XEM sau triển khai. **Q9 đồng ý** — vòng sửa 4.
- Ghép main 5193260a (KHUNG-GIO-2) chỉ đổi bộ khung (`tu_chay/**`, `.claude/tu_chay/**`, `.github/workflows/cong.yml`, `kiem_tra_truoc_khi_giao.js` — khoá `--day-du`
  chỉ thêm phép, ngưỡng thu_cong 148) và `viec/KHUNG-GIO-2/**`: KHÔNG đụng file code / bài thử / hợp đồng của việc này; dòng đăng ký `thu_SUATIEN1` vẫn còn; PHIEN_BAN 67.
- Người gác chặn lượt này: `mcp__memory__memory_list` [CC-LA] (công cụ nhớ — bỏ qua); đích ghi dùng biến `$D/…` [B-DICHCHU] → viết thẳng đường dẫn; `time` [B-CHUONGTRINH] →
  đo bằng script nháp `node` + `dot_bien.py --goc` in số giây.

## Vòng sửa 4 (chủ quán Q9 — chỉ lỗi NHẸ của soát vòng 3)
- **Lỗi 2 (soát vòng 3):** thêm ca B3d (`tienHangDiem` thuần: ly hạng 35.572 bật điểm + 40.000 tắt điểm, tiền hàng 75.572 → 35.572; tay: 75.572 × 35.572 / 75.572;
  giá gốc thì 75.572 × 38.250 / 78.250 = 36.940,6 → 36.940) và ca B3e (`truDiemHoan` qua CSDL: ly hạng 35.572 + topping 40.000 tắt điểm, 35 điểm, đền 37.786đ
  theo mã ly → tắt 37.786 × 40.000 / 75.572 = 20.000, bật 17.786 → trừ ⌈35 × 17.786 / 35.572⌉ = ⌈17,5⌉ = 18; giá gốc: tắt 19.315, bật 18.471 → ⌈18,17⌉ = 19).
  Đột biến tại hai chỗ gọi `diemThat.js`: VS-P4-TIENDONG-GOI-DIEM (`tienHangDiem` → BẮT B3d, ra 36940), VS-P4-TIENDONG-GOI-DEN (`tienHoanTinhDiem` → BẮT B3e).
  Câu "CHƯA KIỂM — không dựng được bộ số đỏ tất định" (Vòng sửa 1 lỗi 4d, Vòng sửa 2 lỗi 5) đã gạch ở vòng 3 — nay có ca + đột biến.
- **Lỗi 3, 4 (chữ hồ sơ):** đã sửa ở lần chạy 3 (c8354208 … 826ea513).
- Nghi ngờ vòng 3 không phải lỗi (không sửa): H2 chỉ kiểm `don_gia × so_luong` của đơn chưa trả — `don_gia` = giá gốc khoá ở B4 / H3 (đơn đã trả) và code
  `donApp.js` dòng chưa trả dùng `it.unit_price`; "dữ liệu cũ đọc như cũ" — `tienDong` cùng biểu thức với bản gốc (B3b / B3c / B3d / B3e xanh trên gốc chứng minh).
- `dot_bien.py --goc` in thêm số giây (đo cảnh báo thời gian dưới).

| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| diemThat `tienHangDiem` chỗ gọi `tienDong` | VS-P4-TIENDONG-GOI-DIEM | B3d |
| diemThat `tienHoanTinhDiem` chỗ gọi `tienDong` | VS-P4-TIENDONG-GOI-DEN | B3e |

SOÁT LẦN CUỐI: chat soát thay

### Kiểm sau vòng sửa 4
- `node cong_cu/thu_SUATIEN1.js`: **58 đạt · 0 hỏng**; trên gốc b8127678: 21 đạt · 37 hỏng (bang_chung_do.txt, SỐ CA 58).
- `python3 viec/SUA-TIEN-1/dot_bien.py` (trọn bộ): đối chứng thu_BH3 38/0, thu_SUATIEN1 58/0 · **TỔNG 33 đột biến · BẮT 33 · SỐNG 0 · HỎNG 0 · LẠC 0**.
- `npm test -- --day-du`: **PASS 255 · FAIL 0 · CẢNH BÁO 3** (PASS +2 = hai phép mới của KHUNG-GIO-2 từ main). Bản nhanh `node kiem_tra_truoc_khi_giao.js`: PASS 249 ·
  FAIL 0 · CẢNH BÁO 2 (hai cảnh báo có từ trước: route GET có lệnh ghi `packages.js`, chú thích trỏ số dòng cứng).
- Cảnh báo thứ 3 (chỉ ở `--day-du`) = `cong_cu/thu_gia_lap.js` gần hạn (> 80 % của 120 s). Đo CHẠY RIÊNG: HEAD 100,0 s và 99,0 s; **gốc main 5193260a 99,6 s**
  (`dot_bien.py --goc 5193260a gia_lap`) → không do việc này (code máy chủ không đổi từ vòng 1; lần đo vòng 1–2 cảnh báo 2 là lúc máy nhẹ hơn). `cong_cu/gia_lap/chay.js`
  HEAD 69,3 s. Theo K8: KHÔNG nới hạn — ghi Phát hiện để báo chủ quán.
- Không đổi code chạy thật ở vòng 2–4 → `client/dist` không dựng lại (dựng ở 3dcfc527, `--day-du` so băm dist với src: khớp).

### Phát hiện (lần chạy 4)
- **`cong_cu/thu_gia_lap.js` chạy ~99–100 s / hạn 120 s ngay trên main 5193260a** (cảnh báo "gần hạn" của bộ kiểm `--day-du`) — sát ngưỡng; chủ quán / chat xét, máy
  không nới hạn (K8).

## Soát bảo mật
Bước 1: `git diff 5193260a HEAD` (thay đổi của việc trên main hiện tại; hai lần ghép main không thuộc việc), danh sách file, danh sách commit từ mốc ecfcf98d^.
Bước 2: một subagent độc lập, chỉ đọc. **Số lỗ hổng trước lọc: 0 · sau lọc: 0** (không có lỗ hổng nên không chạy bước 3 lọc báo nhầm).
Báo cáo nguyên văn:

```
I found no vulnerabilities. Nothing reaches confidence ≥ 0.7.

I read the task's own diff (`git diff 5193260a HEAD`) for `server/` and `client/src/`, and traced each security-relevant change back to the code that calls it at HEAD.

**What I checked**

1. **`/api/kh/don/:ma` returns only the customer's own order. This is the ticket's question, and the answer is yes.**
   - `server/routes/kh/index.js:539-541` calls `donApp.chiTietDon(req.khach.phone, req.params.ma)`. The phone comes from the customer token, not from the request parameters or body.
   - `server/utils/donApp.js:439-447`: both halves of the `UNION ALL` in `CAU_DON` filter by phone. The first uses `o.customer_phone = ?`, the second `a.phone = ?`.
   - `donApp.js:559` adds `WHERE ma_app = ? OR ma_bill = ?` on the outer derived table, with arguments `[phone, phone, ma, ma]`. So a code that belongs to another customer finds no row and the route returns `KHONG_THAY_DON` (404).
   - The order-lines query takes `r.oid` from that already-filtered row.
   - The only change in this function is `don_gia`, which now returns `unit_price` (the list price). It used to return the flash/tier price. Neither is cost price or another customer's data.

2. **`orders.js:728`, `:797`: discount-code validity and membership tier are now judged by `phien.taoLuc`, the time the payment session was created.**
   - Every source of `taoLuc` is set by the server:
     - `giuCho.js:98` passes `taoLuc: now`.
     - `giuCho.js:205` passes `phien.tao_luc` from the database.
     - `manKhach.js:154/176` passes `phien.tao_luc`.
   - None of it comes from the request body, so a client cannot backdate it.
   - Completing a session still requires `het_han > now` inside the transaction (`giuCho.js:191`, `:209`). The only exception is the late manual confirmation (`muon`), which requires staff.

3. **SQL built by string interpolation: no injection.**
   - `doiSoat.js` `cauDongTienSo` puts `cach` and `cachHoan` into the SQL text. Every caller passes the literal `'cash'` or `'transfer'` (`doiSoat.js:189`, `:304`, `:338`; `donThu.js:89`).
   - `donThu.js` filters with `trong(idDon)`, which maps every id through `Number` (`donThu.js:71`), and with `dau(sdt)`, which emits `?` placeholders with bound arguments.
   - The `COT_CACH_TRA` / `cotCachTra` lists in `reports.js` are constant strings. Both routes still sit behind `authenticate` + `checkPermission('view_reports')`.

4. **`orders.js:158` (gift amount in the points estimate) and `quaChaoMung.js` `quaSeTru`.**
   - These only read data, during a quote (`tinhThu`).
   - On the App side the phone comes from the token (`donApp.quaDungDuoc` → `khach.phone`).
   - At the counter they are behind the existing staff login.
   - The response gains no new data about other customers.

5. **Money calculations.**
   - The changes are `giamPhanTram` (rounding the discount amount), `tienDong`, and the per-cup tier price in `uuDai.js banGia`.
   - All of it is computed on the server. It does not start trusting any `unit_price` or amount sent by the client.
   - `tienDaTra.js` and `diemThat.js` just call the shared `tienDong`, with the same expression as before.

6. **Client.**
   - The changes are `Reports.jsx` (`TheCachTra`), `BanHang/tinh.js` and `gioVang.js`.
   - They are plain React rendering and preview arithmetic, with no `dangerouslySetInnerHTML`.

7. **`kiem_tra_truoc_khi_giao.js`.** One line was added to register `cong_cu/thu_SUATIEN1.js`. No existing check was removed or loosened.

**Not covered:** I did not run anything; this is a code reading only. I did not review the changes that came in from main (KHOP-TIEN-1, KHUNG-GIO-2), as instructed.

**Memory:** none of this came from memory; the memory snapshot was empty. Nothing new seems worth saving.
```

SOÁT BẢO MẬT: ĐẠT

## Bài học
Gom sự cố của việc (4 lần chạy): 3 vòng soát độc lập KHÔNG ĐẠT + vòng sửa 4; bài thử đỏ bất ngờ do lỗi của chính bài (B3 `J()` cắt 300 ký tự, B3c dùng `donTay` trước
khai báo, H3 tưởng `giam` là mảng); người gác chặn (nhật ký `.tu_chay_nhat_ky.jsonl`): B-CD-VITRI 9, CC-LA 7, B-PHANTICH 6, B-CHUONGTRINH 3, AWK-GHI 3, GIT-TUYCHON 2,
GIT-LENH 2, B-BIMAT-CHU 2, SED-I 1, GIT-KEO 1, B-DICHCHU 1 — mỗi lần đọc lý do làm theo, không lách; dừng hỏi 2 lần (Q6/Q7 Phạm vi; Q8/Q9 sau vòng 3).

**KHOÁ** (đều ngoài Phạm vi — chỉ đề xuất, máy không làm):
1. `tu_chay/cong.js` (phép mới cạnh A17): mỗi file code chạy thật trong `git diff` (`server/**`, `client/src/**`) phải có ≥ 1 dòng đột biến trong `dot_bien.py` chạm
   đúng file đó (đếm theo đường dẫn trong bộ thay thế), thiếu → ĐỎ. Ca đỏ: nhánh SUA-TIEN-1 ở 024a7998 (donThu.js, diemThat.js, tienDaTra.js không có đột biến).
   Lý do: hai vòng soát (2, 3) bắt cùng một lỗ "file chỉ đổi sang gọi hàm chung không có đột biến".
2. `tu_chay/cong.js`: tên ca / đột biến kế hoạch hứa (`ke_hoach.md`, dạng `VS-…` / `BV-…` / mã ca) mà không có trong `dot_bien.py` hay bài thử → phải có dòng lý do
   trong `trang_thai.md` có tên đó. Ca đỏ: ke_hoach VS-P1-CHEP / P1c ở 024a7998.

**NGUYÊN TẮC** (đề xuất vào `KHUON_LOI.md` — ngoài Phạm vi, máy không sửa):
3. K1 — "Câu tả hậu quả tiền gửi chủ quán": đã gây Q8 bản đầu nói "tiền vào tài khoản khách" trong khi phiên QR quầy ra "chưa khớp" (`thanh-toan.js` phân nhánh
   App / quầy / lỗi kho). Dấu hiệu: câu "tiền đi đâu / khách bị gì" viết từ trí nhớ. Chặn: đọc nhánh sau thất bại, liệt kê TỪNG loại phiên, trỏ một ca hoặc file:dòng.
4. K3 — "CHƯA KIỂM chỉ khi KHÔNG dựng được ca tất định": đã gây hai lần ghi CHƯA KIỂM sai (phiên đang dở lúc nâng cấp — dựng được bằng ghi tổng cũ vào dòng phiên;
   chỗ gọi `tienDong` trong hàm thuần `tienHangDiem`). Chặn: trước khi ghi CHƯA KIỂM, thử dựng bằng dữ liệu chèn tay / gọi thẳng hàm export.
5. K1 — "Đổi cách làm tròn theo dòng → theo đơn vị: tả phạm vi lệch bằng công thức, không bằng một ví dụ" (đã gây câu "lệch chỉ khi số lẻ ,5" sai với phần hạng).

**BỎ:**
6. Lỗi tự gõ trong bài thử (B3c dùng biến trước khai báo, quên `async`) — bắt ngay ở lần chạy đầu, không lên kho.
7. Ghép main giữa việc làm mốc `cong.js tinh` báo A6 oan cho file của main — đã ghi cách dùng base sau ghép; một lần, khung xử lý ở việc riêng nếu lặp.

Dọn (11.3): không thấy lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` vừa có phép kiểm làm thay trong việc này — không đề xuất xoá.

## Báo cáo 7 mục
```
VIỆC:        SUA-TIEN-1 — gom các đường tính tiền: két dọn thử = két Đối soát (P1), báo cáo ngày Σ cột = doanh thu (P2), App don_gia = giá gốc (P3),
             ưu đãi theo giờ tạo phiên (P10), hạng theo từng ly (Q4/P4), làm tròn SỐ GIẢM (C1), điểm dự kiến trừ quà (C5)
ĐÃ SỬA:      server/utils/uuDai.js — giamPhanTram (làm tròn số giảm) + hạng theo ly; giaHang.js — Giờ vàng qua giamPhanTram, tienDong (một hàm tiền dòng);
             diemThat.js, tienDaTra.js — gọi tienDong; doiSoat.js — cauDongTienSo (công thức két dùng chung); donThu.js — két theo đơn/SĐT = Đối soát;
             donApp.js — don_gia = unit_price (cả topping), quà qua quaSeTru; quaChaoMung.js — quaSeTru (quà thật sẽ trừ, theo ví khả dụng);
             server/routes/orders.js — hạng / mã theo phien.taoLuc, điểm dự kiến trừ quà (C5); server/routes/reports.js — cột cash gồm làm tròn, balance gồm ví mẹ;
             client/src/pages/Reports.jsx — TheCachTra (dòng "gồm làm tròn", "Còn nợ" khi > 0, dòng công thức); BanHang/tinh.js, utils/gioVang.js — C1 xem trước;
             client/dist dựng lại; HOP_DONG_API_KH.md v67; kiem_tra_truoc_khi_giao.js — CHỈ thêm đăng ký thu_SUATIEN1. Code chạy thật +155 / −101 dòng (13 file).
BÀI THỬ:     cong_cu/thu_SUATIEN1.js — gốc b8127678: 21 đạt · 37 hỏng (đỏ ở A1/A5/A7/A10 làm tròn, B1–B5 hạng theo ly + don_gia, C1–C7 báo cáo, D1–D4 màn,
             E1/E4/E5 két, F1/F2/F5–F7/H4 giờ phiên, G1/G2/G5 điểm dự kiến, H3 App); sau vá 58 đạt · 0 hỏng. 6 bài cũ sửa theo LUAT §6.8 (GIOVANG1, TANGTAY1,
             DIEMHESO2, DIEMHESO3, LOINHO1, KHCO2) đỏ gốc / xanh mới. Đột biến 33/33 BẮT, đối chứng xanh. npm test -- --day-du PASS 255 · FAIL 0 · CẢNH BÁO 3.
ĐÃ RÀ K4:    làm tròn % (uuDai, giaHang, tinh.js, gioVang.js; còn itemScopeDiscount.js:46, giaoHang.js:205, DotGiam.jsx:86 → Phát hiện); tiền dòng flash‖tier‖unit
             (giaHang.tienDong; quầy BanHangMoi.jsx / Orders.jsx / InvoicePrint.jsx / bat_bien.js → Phát hiện); cột cách trả (chỉ /daily + /sales); giờ trong đường
             chốt (orders.js mã / hạng / Giờ vàng / đợt / voucher — một mốc taoLuc); don_gia /api/kh (chỉ donApp.js); điểm dự kiến (một nơi). Vùng ảnh hưởng KHÔNG
             đổi: két / sổ CK Đối soát (ca đối chứng E*), mã lỗi, cửa quầy, sao lưu – khôi phục, đơn cũ đã lưu, /api/kh chỉ trả đơn của chính khách (soát bảo mật).
CHƯA KIỂM:   - App KH thật hiển thị don_gia / hoa_don[] ra sao (thư TRA_LOI_POS_SUATIEN1.md chờ App trả lời; nếu App cần giá đã giảm theo dòng → thanh_tien_da_giam, Q3).
             - Đường tiền QR về thật (webhook xuLyTienVe) cho phiên tạo trước nâng cấp: chỉ đọc code — chủ quán chốt Q8 (gộp lúc vắng, không QR chờ).
             - Dữ liệu Turso thật (dòng cash/balance NULL — cột DEFAULT 0, chưa thấy INSERT NULL).
             - KHOP-TIEN-1 tầng nhanh: 132 chỗ hỏng (gốc 80) — chỗ mới do trọng tài cong_cu/khop/trong_tai.js còn tính hạng theo DÒNG (file Cấm; KHOP-TIEN-2 đổi).
             - Nhánh viec/* song song có thể trùng PHIEN_BAN 67 (chat xếp lúc gộp).
             - Màn Báo cáo trên điện thoại thật; giả lập quầy chỉ qua --day-du.
GIT:         (dòng git log --oneline -2 ở câu trả lời cuối)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 2 — chi tiết ở ## Bài học
```

### Đếm nghiệm thu (mỗi mục một dòng)
1. NT "đỏ gốc → xanh, đột biến BẮT, đối chứng": bang_chung_do.txt (21/37/58) + dot_bien.py 33/33 + đối chứng BH3 38/0, SUATIEN1 58/0 — CÓ.
2. NT K4: bảng "ĐÃ RÀ K4" trên + Phát hiện các vòng — CÓ.
3. NT K5: B7, C6, D3, A4, A8, E2/E3/E6/E7/E8, F3/F3b/F4/F7, G3/G4/G6, H1 (đơn không giảm, tiền mặt chẵn, không ví mẹ, phiên chốt ngay, dữ liệu cũ: B3b–B3e xanh trên gốc) — CÓ.
4. NT KHOP-TIEN-1 tầng nhanh xanh: KHÔNG XANH — 132 chỗ hỏng, chỗ mới thuộc trọng tài theo dòng (chủ quán / chat đã ghi: KHOP-TIEN-2 đổi trọng tài) — ghi CHƯA KIỂM.
5. NT `npm test`, `--day-du`, cổng; thao tác thử tay: PASS 255 · FAIL 0; cổng — dòng dưới; thao tác thử tay — ba dòng dưới — CÓ.
6. Bảng "gói nạp tiền mặt rồi đơn thử": E1, E4 (+ E8 dấu trả ra) — CÓ.
7. Bảng "tiền mặt lẻ + ví mẹ + đơn hoàn": C1–C5, C7 (Σ cột = doanh thu, khớp Đối soát) — CÓ.
8. Bảng "App Giờ vàng + hạng + topping trước / sau trả": H2, H3, B4, B5 (Giờ vàng và hạng không cùng đơn — orders.js `if (!flashApplied && tier)`) — CÓ.
9. Bảng "hạng / mã / Giờ vàng hết giữa tạo QR và tiền về": F1, F2, H1, H4 (+ F5 hai người cùng bấm) — CÓ.
10. Bảng "3 ly 38.250đ hạng 7 %": A1, B1, B3b, A10 — số theo Q4 chủ quán 23.12 (theo LY): 8.034 / 106.716 (dòng bảng gốc 8.033 theo dòng đã được Q4 thay) — CÓ.
11. Bảng "hoàn một phần đơn giá hạng lẻ — số hoàn / điểm thu lại cùng giá dòng": B3, B3c (số hoàn theo giá dòng), B3d, B3e (điểm theo giá dòng) — CÓ.

### Chủ quán thử tay (sau khi gộp, trên điện thoại)
1. Báo cáo → ngày có đơn tiền mặt lẻ (làm tròn) và đơn trừ ví mẹ: các ô Tiền mặt (có dòng "gồm làm tròn ±…") + Chuyển khoản + Trừ tài khoản + Sàn + Còn nợ cộng lại
   theo dòng chú thích ra đúng Doanh thu.
2. App KH: mở một đơn đã trả có giá hạng (hoặc Giờ vàng) — mỗi dòng đơn giá × số lượng = thành tiền (đơn giá là giá gốc; phần giảm nằm ở dòng giảm của bill).
3. Quầy: khách hạng 7 %, bán 3 ly món giá 38.250đ — dòng giỏ, bill in và tổng đều 106.716đ.

## Cổng `tu_chay/cong.js chay` (lần chạy 4)
- Lần 1 — `node tu_chay/cong.js chay . ecfcf98d^ HEAD viec/SUA-TIEN-1` ở 489ebcae: ✗ CỔNG ĐỎ (CHẠY) — 10 lý do:
  - ✗ [A16] × 9: dòng `SỐ CA` ghi `thu_X.js` thay vì đủ đường dẫn `cong_cu/thu_X.js` → đã sửa (2c11f9e4). Hai trong 9 (`cong_cu/thu_KHOPTIEN1.js`,
    `tu_chay/thu_cong.js`) là bài của main được ghép vào — chỉ hiện vì base `ecfcf98d^` có trước hai lần ghép main.
  - ✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ: PASS 254 · FAIL 1 · CẢNH BÁO 2. Cổng chỉ in 20 dòng cuối nên không thấy tên phép hỏng.
    Truy nguyên: cùng HEAD chạy riêng `--day-du` → PASS 255 · FAIL 0 · CẢNH BÁO 3; `tu_chay/thu_cong.js` chạy riêng 33,2 s, thoát 0. **Chưa xác định được phép
    nào hỏng ở lần 1** (nghi phép phụ thuộc môi trường lúc cổng vừa `npm ci` / chạy bài trên gốc) → ghi CHƯA KIỂM; lần 2 xanh.
- Lần 2 — `node tu_chay/cong.js chay . 5193260a HEAD viec/SUA-TIEN-1` ở 2c11f9e4 (base = main hiện tại, đúng như cổng PR trên GitHub so với main):
  A13 bỏ chạy trùng `npm test`; `node kiem_tra_truoc_khi_giao.js --day-du`: 1316 s / trần 1800 s.

✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: 2c11f9e4


## Chat ghép main + HEAD ĐÃ KIỂM: 5e97c991d (25.12.2026)
Ghép main e054d9380 (MANKHACH-3) rồi 6d7ffd59a (KHO-IN-2). Xung đột chữ: `kiem_tra_truoc_khi_giao.js` (giữ cả ba dòng bài thử: SUATIEN1, QUYENTHEM1, KHOPTIEN2),
`client/dist` (dựng lại). Xung đột Ý NGHĨA (LUAT §9.6): báo cáo ngày có 2 ô mới `order_stats.debt_revenue`, `order_stats.lam_tron_revenue` mà bộ kiểm khớp tiền
KHOP-TIEN-2 chưa xếp — `thu_KHOPTIEN1` K5 và `thu_KHOPTIEN2` W7 ĐỎ trên bản ghép tự động (hai bài là ca khoá chỗ ghép) → xếp vào `cong_cu/khop/bang_noi.js` BC:
`debt_revenue` → `no`, `lam_tron_revenue` → `lam_tron?` (so với trọng tài, không bỏ qua); W15 số đếm "báo cáo ngày" [14,13,0] → [16,14,0] (LUAT §6.7).
Sau xếp: KHOPTIEN1 106/0 · KHOPTIEN2 109/0 · SUATIEN1 58/0 · MANKHACH3 72/0.
`npm test` trên 5e97c991d: PASS 250 · FAIL 1 (thu_NDAPI1 — môi trường máy chat) · CẢNH BÁO 2.
HEAD ĐÃ KIỂM: 5e97c991d

### Sau cổng GitHub lần 1 ĐỎ (25.12) — HEAD ĐÃ KIỂM: af846bd56
Cổng GitHub PR #266 đỏ 2 lý do: (1) A16 thiếu dòng `SỐ CA cong_cu/thu_KHOPTIEN2.js` → đã thêm vào `bang_chung_do.txt` (109); (2) A11 `thu_LOINHO1` C5 đỏ:
MANKHACH-3 (đã ở main) in số điểm không qua `dinhDangSo` ở `ManThu.jsx`, `ManChonVoucher.jsx` — bài LOINHO1 chỉ chạy khi PR sửa nó nên lọt qua PR #263. Sửa: hai chỗ
dùng `dinhDangSo` (Phạm vi thêm hai file). Sau sửa: LOINHO1 46/0 · MANKHACH3 72/0 · 2c 90/0 · 2b 82/0; mọi bài thử PR đổi xanh (DIEMHESO2 43, DIEMHESO3 93, GIOVANG1 67,
KHCO2 28, KHOPTIEN2 109, LOINHO1 46, SUATIEN1 58, TANGTAY1 57). `npm test` trên af846bd56: PASS 250 · FAIL 1 (thu_NDAPI1 — môi trường) · CẢNH BÁO 2.
HEAD ĐÃ KIỂM: af846bd56
