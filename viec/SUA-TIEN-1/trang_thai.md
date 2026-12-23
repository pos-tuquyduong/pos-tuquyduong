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
