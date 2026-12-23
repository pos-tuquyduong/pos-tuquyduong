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
