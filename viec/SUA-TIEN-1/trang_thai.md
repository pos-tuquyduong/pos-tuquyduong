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
- Tầng khớp tiền `node cong_cu/khop/chay.js` (lệnh riêng, chưa vào bộ kiểm): gốc 80 chỗ hỏng → đã vá 151. Đơn D10, D22 (đợt %) hết lệch nhờ C1;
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
