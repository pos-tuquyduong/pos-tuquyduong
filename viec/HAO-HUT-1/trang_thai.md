# HAO-HUT-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (30.11.2026)
- Nhánh: `viec/HAO-HUT-1`; cây sạch; `git fetch origin viec/HAO-HUT-1` được.
- HEAD `e2101b5` · FETCH_HEAD `e2101b5` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  e2101b5 PHIEU: HAO-HUT-1 — ghi nhanh da ghep KHO-DON-VI-1, buoc 042 — chat ban 43
  2a97df3 Ghep viec/KHO-DON-VI-1 (#118, gom main 10fa29c5) vao viec/HAO-HUT-1 truoc khi may chay — chat ban 43
  6570a0c KHO-DON-VI-1: chat soat lan cuoi + ghep main, HEAD DA KIEM 5b38173a — chat ban 43
  ```
- Có commit `PHIEU: HAO-HUT-1` (e2101b5).

## Bước 3 — kế hoạch
- `ke_hoach.md` đã viết. Phiếu "Chờ duyệt kế hoạch" → commit, push, DỪNG. Chờ chủ quán duyệt + trả lời `## Câu hỏi`.
- Agent phụ (chỉ đọc) soát 4 câu — đã sửa kế hoạch theo: bỏ cột thứ ba `kho_chot.moc` (ghi mốc vào ảnh chốt); thêm đường sửa / huỷ phiếu kỳ trước
  (`duLieu.js:304-308`); hai đột biến D3 tương đương → thay ba đột biến giết được; thêm ca H12c, H12g, H18 (đơn vị hiện, quản lý 200, 7/30 ngày),
  H23, H24, H25; tồn đầu ≠ 800.
- Lệnh bị người gác chặn: `[SED-I]` (lệnh python sửa kế hoạch kèm `sed -i` ở cuối — cả lệnh không chạy) → viết lại file bằng Write.
- Stop hook báo `npm test` đỏ ở thu_BH2.js (G1) và thu_NDAPI1.js (A2): `fatal: bad revision 'cbbb809..HEAD'` — kho NÔNG (phiên mở từ bản chụp),
  không phải do code (việc này chưa đổi file nào ngoài `viec/HAO-HUT-1/`). `git fetch -q --unshallow origin viec/HAO-HUT-1` → `npm test`:
  `ĐẾM: PASS 141 · FAIL 0 · CẢNH BÁO 1`.

## Duyệt kế hoạch (chủ quán 30.11, chat bàn 43) → làm tiếp từ bước 4
- 4 câu trả lời + 2 chỗ ĐỔI (tiền theo GIÁ LÚC KIỂM; cả ba cấp % ở CaiDatKho.jsx, không đụng NguyenLieu.jsx) — ghi đầu `ke_hoach.md`.

## Bước 4–6 — bài thử đỏ trước, sửa, kiểm
- `cong_cu/thu_HAOHUT1.js` viết trước, commit (có `JWT_SECRET` — luật người gác) rồi chạy trên code chưa vá: lần đầu 19 đạt · 60 hỏng; bản HIỆN
  TẠI (sau vòng sửa 4, 97 ca) trên cây gốc e2101b58: **21 đạt · 76 hỏng** (bằng chứng `bang_chung_do.txt`, như cổng A11). Lần chạy đầu sập nền (tên
  chuẩn "nl bd" trùng giữa "NL Bd" và "NL BD") → đổi tên ca thành "Bo".
- Sau vá (HEAD hiện tại): **97 đạt · 0 hỏng** · `npm test -- --day-du`: **PASS 146 · FAIL 0 · CẢNH BÁO 1** (cảnh báo có từ trước: `packages.js:196`
  GET có lệnh ghi).
- Siết H21c trước khi ghi bằng chứng (chỉ một ô khoá là đạt → MỌI ô % phải khoá) — để đột biến VS-O-NL-MO bị bắt.
- Ca H12f (dòng gói `xuat` mang san_pham_id) KHÔNG viết riêng: câu đã dùng lọc `d.nguyen_lieu_id = …` nên dòng gói không thể chạm nguyên liệu —
  không có đột biến hợp lý nào cho nó (ghi CHƯA KIỂM).
- Lệnh bị người gác chặn: `[B-PHANTICH]` (gộp `node --check … && git add …` — lệnh chạy script phải đứng một mình; `$'…'` trong grep),
  `[B-DICHCHU]` (cp tới `$S/…` — đích phải viết thẳng). Làm lại đúng dạng.

## Chỗ vá → đột biến (cổng A17 / A18) — `python3 viec/HAO-HUT-1/dot_bien.py`
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| tinh.haoHutQuaNguong | VS-KHONG-DUNG-BO-QUA · VS-CHI-THIEU · VS-BO-SAI-SO · VS-NHO-HON-KHONG-SAI-SO · BV-TINH | H6 · H4 · H5 · H1 · H1 |
| kiemKe — % trên đã dùng | VS-TREN-TON | H1 |
| haoHut.daDungKy (loại dòng) | VS-CONG-PHAT-SINH · VS-CONG-DAT-HANG · VS-BO-CHO-DUYET | H12a · H12d · H13c |
| haoHut.daDungKy (cửa sổ kỳ — cả hai cận) | VS-KHONG-KY · VS-KY-CAN-TREN | H14 · H14b |
| haoHut.daDungKy (trừ phiếu huỷ / sửa) | VS-KHONG-TRU-HUY · VS-HUY-KHONG-CAN-DUOI · VS-KHONG-KEP-0 | H12g · H12h · H12i |
| haoHut.bangPhanTram / docPhanTram / hopLe | VS-NHOM-TRUOC · VS-KHONG-KIEM-100 · VS-HOPLE-THO · VS-NHOM-0-TRUTHY · VS-MAC-DINH-0-OR | H8 · H19c · H27 · H19i · H19i |
| haoHut.luuPhanTram / duongHaoHut | VS-QUAN-LY-DOI · VS-MAC-DINH-KHONG-XOA · BV-ROLLBACK · VS-NHOM-KHONG-MANG · VS-ID-0 | H19b · H19g · H19h · H19c · H19c |
| 042_hao_hut | VS-DE-DA-CAI | H11b |
| kiemKe.luuKiem + haoHut.danhGia / chuTrongMuc | BV-KIEM-KE · VS-AP-THANH-PHAM · VS-AP-BAN-GIAO · VS-AP-BAN-GIAO-AN · VS-BO-CHU-TRONG-MUC · VS-TRONG-MUC-0 · VS-TRONG-MUC-KHONG-DOI-DV | B1 · K3 · K2b · K2c · H24 · K1b · H24b |
| haoHut.docBang (tiền) | VS-GIA-HIEN-TAI · VS-TIEN-KHONG-TRON · VS-TIEN-TUNG-LAN · VS-THIEU-DA-DUNG-0 · VS-GIA-NULL-MUON · VS-CO-GIA-KHI-KHONG-LECH | H26 · H18b · H18b · H26c · H26d · H18i |
| haoHut.khoangNgay / docBang (cận ngày, trần, ngày ảo) | VS-BANG-CAN-TREN · VS-BANG-CAN-DUOI · VS-366-HUT · VS-366-NOI · VS-NGAY-AO | H18h · H18h · H20b · H20b · H20c |
| CaiDatKho.jsx / index.jsx | VS-O-NL-MO · BV-TAB | H21c · H21e |

Kết quả (HEAD hiện tại): ĐỐI CHỨNG XANH 97 đạt · 0 hỏng · **45 đột biến · BẮT 45 · SỐNG 0 · HỎNG 0 · LẠC 0**.
Hai mục D3 tương đương (≤ → <, bỏ vế không dùng mà lệch) thay bằng VS-BO-SAI-SO, VS-NHO-HON-KHONG-SAI-SO, VS-KHONG-DUNG-BO-QUA (chủ quán duyệt 30.11).

## Ngân sách
Code thêm 363 dòng, bớt 8 (`git diff --numstat e2101b58 HEAD -- server client/src`; phiếu ~300, kế hoạch ~330; vòng sửa 4 không đổi code): haoHut.js 171 (ước 110 — thêm giá lúc kiểm + cờ giá hiện
tại theo quyết định 30.11, đọc phòng thủ, chú thích đầu file), CaiDatKho +55 −4, HaoHut.jsx 57, duongHaoHut 34, 042 19, kiemKe +12 −3, tinh +11 −1,
index +3, duong +1. Bài thử 479 dòng (ước ~350 — thêm ca qua 3 vòng soát).

## Câu hỏi
(đã trả lời 30.11 — không còn câu mở)

## Soát độc lập — vòng 1 (agent /ra-soat, diff e2101b58..HEAD — 2f0d748 là PHIEU đầu nhưng nằm trước các lần ghép việc khác)
Báo cáo chép nguyên văn:
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
- server/kho/haoHut.js:72 (vế `p.huy_luc > ?` với `truoc.luc`) — KHÔNG có ca nào khoá cận dưới của cửa sổ "trừ phiếu kỳ trước bị huỷ / sửa".
  Đột biến tự dựng (bản sao nháp, kho không đổi): `truoc.luc` → `'0000'` → `node cong_cu/thu_HAOHUT1.js --may-chu <bản sao>/server` ra 79 đạt · 0 hỏng
  — SỐNG. Gỡ vế đó thì mọi phiếu huỷ TRƯỚC lần chốt trước sẽ bị trừ lại mỗi tối → "đã dùng" hụt → báo oan / "không dùng mà lệch" sai. H12g chỉ thử
  huỷ TRONG kỳ; thiếu ca "phiếu huỷ trước lần chốt trước → tối sau KHÔNG bị trừ". — K3
- cong_cu/thu_HAOHUT1.js ca K2b (bàn giao lệch −200 g) — không đủ điều kiện kích hoạt lỗi "áp ngưỡng cho bàn giao": BG đã dùng 800 g, cho phép
  24 g, lệch 200 g đằng nào cũng vượt → vẫn báo. K2b chỉ bắt đột biến nhờ dò TRƯỜNG trong ảnh. Đột biến tự dựng: tính hh cho MỌI chế độ (kiemKe.js:203)
  nhưng chỉ chép trường vào ảnh khi kiemke (:213) → 79/79 xanh, SỐNG. Kế hoạch mục 6 hứa "lệch 1 g vẫn báo" cho bàn giao nhưng bài thử không có ca
  đó. (Thành phẩm K3 cũng chỉ bắt nhờ có / không trường trong ảnh.) — K3
NGHI NGỜ:
- Quản lý GIÁN TIẾP nâng % được: PUT /kho/nguyen-lieu/:id (duong.js:67, QUAN_LY) ghi nhom_id (duLieu.js:29) → chuyển nguyên liệu sang nhóm % cao (vd Rau
  củ quả 5%) = mức cho phép rộng hơn. Hở đúng lý do chủ quán chốt "chỉ chủ quán đổi %". Cùng loại quyền tắt "Kiểm hằng ngày" của quản lý (/nguong,
  duong.js:459) đã có. Cần chủ quán quyết; không phải lỗi mã của việc này.
- haoHut.js:72 khe nhỏ: phiếu id ≤ mốc trước, huỷ giữa lúc mở màn lần trước và lúc chốt lần trước, của nguyên liệu KHÔNG có trong danh sách kiểm lúc
  đó → đã tính vào kỳ trước nhưng không bao giờ trừ. Rất hiếm, nghiêng an toàn (báo thừa).
- Lần kiểm đầu sau triển khai (chốt cũ chưa có mốc, haoHut.js:57): mốc theo giờ chốt → ly bán lúc màn trước đang mở tính về kỳ trước → đêm đầu "đã dùng"
  hụt, có thể báo thừa. Hướng an toàn; nên ghi Phát hiện.
- Chưa từng kiểm kê → mốc 0: "đã dùng" = toàn bộ bán từ trước → lệch tích luỹ lớn có thể lọt im. Đúng chữ phiếu ("từ lúc có tồn").
- Tiền tính trên lệch đã làm tròn 3 chữ số đơn vị lưu (kiemKe.js:213 gon(d.lech)) → nguyên liệu lưu kg sai tối đa 0,5 g / lần chốt (hàng 2 triệu đ/kg
  ≈ 1.000 đ / lần).
- PUT /settings chung (routes/settings.js:131) chỉ chủ quán ghi kho_*, nhưng không kiểm 0–100 cho kho_hao_hut_mac_dinh → giá trị sai bị bỏ qua im lặng,
  áp 3 (haoHut.js:26 hopLe). Không phải lỗ bảo mật.
- H12f (dòng gói mang san_pham_id) không viết — máy đã ghi CHƯA KIỂM; SQL lọc d.nguyen_lieu_id IS NOT NULL (haoHut.js:69) → đột biến tương đương; chấp nhận.
NGHIỆM THU: 11/12 mục có bằng chứng · mục thiếu: D4 (chưa tới bước: /soat-bao-mat, /ra-soat, node tu_chay/cong.js chay, thử tay 3 thao tác)
  A1 có (H10, H19a–f, H8/H9, H9 4%, H11a/b/c, H25) · A2 có (H1–H6, H5/H5b kg, tinh.js:131) · A3 có nhưng cận dưới cửa sổ huỷ chưa khoá (lỗi 1) ·
  B1 có · B2 có (H17, duong.js:479) · B3 có nhưng yếu (lỗi 2) · C1 có (H21a/b/c/d; 390 px chưa thử) · C2 có (H18a–g, H26, H26b, H20, H21e/f) ·
  D1 có (--cay-goc e2101b58: 19 đạt · 60 hỏng) · D2 có (thu_KHOGON1 145/0, thu_KHOGON2 94/0, thu_KHODONVI1 62/0) · D3 có (23 đột biến; chạy lại
  VS-AP-BAN-GIAO, VS-KHONG-TRU-HUY: BẮT; 2 đột biến tự dựng SỐNG) · D4 chưa tới bước (--day-du: PASS 146 · FAIL 0 · CẢNH BÁO 1).
  Đã xác nhận: K4 mọi loại dòng sổ đúng chỗ (huỷ đơn banHang.js:131; bỏ đi :127; từ chối duLieu.js:279 → huy; sửa duLieu.js:304; giamPhieuCho
  kiemKe.js:135 chỉ thành phẩm; ghiKho duLieu.js:192 tách lô tổng không đổi; bấm lại cùng mã kiemKe.js:161 trả ảnh đã lưu; mọi chỗ đọc anh bỏ qua khoá
  lạ). Tiền / bảo mật: không tin màn gửi (haoHut.js:77, 84); GET /hao-hut* QUAN_LY (quản lý vốn thấy giá, duong.js:206); PUT /hao-hut CHU_QUAN, trong
  giao dịch, rollback khi huy (wallets.js:143). P1: dist build cùng 12c7709e, --day-du xanh. K1: chú thích khớp code.
ĐƠN GIẢN / ĐỐI SOÁT:
- 042_hao_hut.js:17 CREATE TABLE IF NOT EXISTS _sao_luu_042_… luôn no-op (themCot đã tạo cùng tên khi bảng có dòng; bảng trống thì không có nhóm rau
  → đã return). Bỏ dòng, để chú thích.
- haoHut.js:85 fallback `?? tinh.HAO_HUT_MAC_DINH` không bao giờ chạy (bangPhanTram phủ mọi nguyên liệu) lại bỏ qua mặc định đã cài — code chết.
- haoHut.js:68 `p.loai <> 'DH'` thừa (DH chỉ có dòng 'dat', LOAI_DUNG đã loại).
- CaiDatKho.jsx:32 Promise.all gộp GET /hao-hut/cai-dat → đường đó lỗi thì cả màn Cài đặt kho không mở. Nhẹ.
- Bảng Hao hụt quy ra tiền nhưng KHÔNG kèm quy tắc đối soát / không vào màn Đối soát (LUAT §5). Phiếu không đòi — ghi rõ để chủ quán quyết.
CHƯA SOÁT ĐƯỢC: giao diện 390 px + 3 thao tác thử tay; tên nhóm "Rau củ quả" thật trên Turso; node tu_chay/cong.js chay, /soat-bao-mat; không chạy lại
  đủ 23 đột biến (chỉ 2).
BÀI HỌC:
- KHOÁ — mỗi vế của một cửa sổ thời gian / mốc (cận dưới, cận trên) phải có ca đặt sự kiện NGAY NGOÀI vế đó + đột biến gỡ vế (ở đây: huỷ trước lần
  chốt trước).
- KHOÁ — ca "phải KHÔNG áp X" (bàn giao, thành phẩm) phải dùng độ lệch nằm TRONG ngưỡng X; nếu không chỉ phép dò trường bắt được, tách trường là lọt.
- NGUYÊN TẮC (K4 quyền) — chủ quán khoá quyền đổi tham số theo cấp (nguyên liệu → nhóm) thì rà cả đường đổi QUAN HỆ cấp (đổi nhom_id), không chỉ
  đường ghi giá trị.
```

## Vòng sửa 1
- Lỗi 1 (cận dưới cửa sổ trừ phiếu huỷ): thêm ca **H12h** (NL HC: bán 200 g rồi huỷ TRƯỚC lần chốt R1; R2 bán 800, thiếu 24 → phải trong mức, đã dùng
  800) + đột biến **VS-HUY-KHONG-CAN-DUOI** (`truoc.luc` → `'0000'`, đúng đột biến người soát dựng) → BẮT ✗ H12h.
- Lỗi 2 (bàn giao chỉ bắt nhờ dò trường): thêm ca **K2c** (BG2 bán 800 g lúc màn kiểm kê R5 đang mở → thuộc kỳ sau; sáng D5 bàn giao CHỈ BG2 lệch 1 g
  → vẫn chú ý) + đột biến **VS-AP-BAN-GIAO-AN** (chấm ngưỡng mọi chế độ, chỉ chép trường khi kiểm kê — đúng đột biến người soát dựng) → BẮT ✗ K2c.
  Thành phẩm (K3): nếu áp ngưỡng nhầm, "đã dùng" tra theo id NGUYÊN LIỆU nên thành phẩm luôn = 0 → "không dùng mà lệch" → vẫn báo — hành vi tương đương
  (trừ khi id thành phẩm trùng id nguyên liệu có bán); K3 giữ phép dò trường (ảnh thành phẩm như cũ — B3). Ghi CHƯA KIỂM.
- Gọn: 042 bỏ `CREATE TABLE IF NOT EXISTS _sao_luu_042…` (no-op — themCot đã sao lưu; chú thích ghi rõ); haoHut.danhGia bỏ `?? HAO_HUT_MAC_DINH` (chết);
  haoHut.daDungKy bỏ `p.loai <> 'DH'` (thừa); CaiDatKho: GET /hao-hut/cai-dat lỗi → ẩn phần hao hụt, phần còn lại của màn vẫn mở.
- Nghi ngờ của người soát → Phát hiện (dưới) / CHƯA KIỂM; không sửa (ngoài Phạm vi hoặc cần chủ quán quyết).
- Sau vòng sửa: bài **81 đạt · 0 hỏng**; gốc **20 đạt · 61 hỏng**; **25 đột biến · BẮT 25**; `npm test -- --day-du` **PASS 146 · FAIL 0 · CẢNH BÁO 1**.

## Soát độc lập — vòng 2 (agent mới, diff e2101b58..HEAD)
Báo cáo chép nguyên văn:
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
- server/kho/haoHut.js:66 (vế `p.id <= ?` với `moc` — CẬN TRÊN kỳ "đã dùng") — đột biến R-KY-CAN-TREN (`p.id <= ? + 1000000`) SỐNG, 81/81 xanh. Gỡ vế
  này thì phiếu bán lúc màn kiểm đang mở bị cộng hai lần (kỳ này và kỳ sau) → mức cho phép phồng → giấu thiếu hụt. Bài đã dựng đúng tình huống
  (R5: BG2 bán 800 g trong `giua`, ghi chú "thuộc kỳ sau") nhưng không kiểm da_dung của BG2 ở R5, cũng không có lần kiểm kê sau để thấy. — K3
- server/kho/haoHut.js:144 (`ngay <= ?` — cận trên khoảng ngày của bảng) — R-BANG-CAN-TREN (`<=` → `<`) SỐNG: R4 (03.12) và R5 (04.12) không có dòng
  nguyên liệu nào lệch nên "7 ngày tới hôm nay" bỏ mất ngày hôm nay mà không ca nào đỏ. — K3
- server/kho/haoHut.js:113 (`mac_dinh: null` → DELETE khoá = về 3%) — R-MAC-DINH-XOA (`if (md == null) {}`) SỐNG. H19d chỉ thử null cho nguyên liệu;
  ô mặc định ở CaiDatKho gửi null khi chủ quán xoá ô — luồng này không có ca. — K3 (A1)
- server/kho/duongHaoHut.js:30 (`huy: true` → rollback khi 404) — R-KHONG-HUY-TX SỐNG. H19e chỉ gửi MỘT id lạ; thân {nhom:[hợp lệ],
  nguyen_lieu:[{id:999999}]} mất rollback sẽ ghi nửa chừng (haoHut.js:102 hứa "kiểm HẾT rồi mới ghi"). — K3
- server/kho/haoHut.js:83 (`trong_muc: !vuot && Math.abs(lech) > SAI_SO`) — R-TRONG-MUC-0 (bỏ vế |lech|) SỐNG: mất vế này mọi dòng KHÔNG lệch hiện trong
  "hao hụt trong mức: X 0 / 24 g" ở Diễn biến. K1 chỉ kiểm chu_y, không kiểm chi tiết vắng chữ đó. — K3
- server/kho/haoHut.js:153 (chốt CŨ chưa có da_dung → "—") — R-THIEU-DA-DUNG SỐNG. Mọi chốt kiểm kê trên production trước HAO-HUT-1 rơi vào nhánh này
  (LUAT §6.6), nhưng H26b chỉ xoá `gia`, không xoá `da_dung`. — K3/K5 (dữ liệu cũ)
- server/kho/haoHut.js:30 (`hopLe` — đọc % phòng thủ, "lạ = theo cấp trên") — R-HOPLE-THO (`Number(x)`) SỐNG. Khoá kho_hao_hut_mac_dinh ghi được qua
  PUT /settings chung (routes/settings.js:133, chỉ chủ quán, không kiểm 0–100); "abc" mà không có hopLe → NaN → `> NaN` luôn false → KHÔNG BAO GIỜ báo.
  Lời hứa ở haoHut.js:4 không có ca. — K3
- server/kho/haoHut.js:137 (trần 366 ngày) — R-366 SỐNG: chỉ ca 2025-01-01 (xa trần), không ca ngay trên / ngay dưới 366. — K3 (ngưỡng)
- server/kho/haoHut.js:68 (kẹp `Math.max(0, n)`) — R-KHONG-KEP-0 SỐNG: không ca sửa phiếu kỳ trước GIẢM lượng (huỷ 800, phiếu mới 600 → −200). — K3
- viec/HAO-HUT-1/trang_thai.md mục "Chỗ vá → đột biến" — số và bảng còn của trước vòng sửa ("79 đạt · 23 đột biến", thiếu VS-HUY-KHONG-CAN-DUOI,
  VS-AP-BAN-GIAO-AN); mục Ngân sách "042 20" trong khi file thật 19 dòng. — K1 (cập nhật lại MỌI số sau vòng sửa)
NGHI NGỜ:
- haoHut.js:67 vế `p.huy_luc <= ?` (mocLuc): R-HUY-CAN-TREN SỐNG nhưng TƯƠNG ĐƯƠNG — kiemKe.js:80-82 gocCua đã 409 mọi phiếu huỷ sau mocLuc chạm
  nguyên liệu trong danh sách kiểm. Hoặc bỏ vế (và tham số mocLuc), hoặc ghi rõ tương đương.
- Chỉnh tay giữa ngày (kiemKe.js:229-259) đặt lại tồn nhưng kỳ "đã dùng" vẫn từ lần KIỂM KÊ TỐI trước (haoHut.js:52) → lệch tối chỉ tính từ lúc chỉnh, mức
  cho phép tính cả ngày → nới mức → có thể GIẤU thiếu hụt. Đúng chữ phiếu A3; chiều nguy hiểm (báo thiếu), cần chủ quán quyết. (Ngược lại nguyên liệu
  vừa bật "Kiểm hằng ngày" báo thừa — an toàn.)
- Kế hoạch §8 hứa "khôi phục bản sao lưu cũ thiếu 2 cột — mỗi luồng một ca ở mục 6" nhưng thu_HAOHUT1.js không có ca khôi phục. Đọc code: backup.js chỉ
  khôi phục kho_* khi kho trống và chèn theo cột của tệp → cột thiếu = NULL = theo cấp trên. Đúng về lý, lời hứa không có ca.
- Không ca nào khoá việc quản lý sửa tên nhóm giữ nguyên %. Đọc code thì không mất: duong.js:91-93 PUT /nhom chỉ SET ten, thu_tu; duLieu.js:36 COT_NL
  không có cột hao hụt.
- Bảng (haoHut.js:158): một nguyên liệu có MỘT lần chốt chưa giá → cả dòng "chưa có giá", phần đã có giá cũng không vào tổng. Bảo thủ; nên ghi Phát hiện.
- CaiDatKho.jsx:39 `ghi` gọi `tai()`, mà tai giờ đặt lại cả `pt` lẫn `nguong` → sửa % và ngưỡng cùng dòng rồi bấm "Lưu ngưỡng" → phần % chưa lưu mất
  im lặng (hai nút cạnh nhau, :136-139). Nhẹ, giao diện.
- Phát hiện cũ (quản lý đổi nhom_id để nới %) vẫn mở — cần chủ quán quyết.
NGHIỆM THU: 11/12 mục có bằng chứng · mục thiếu: D4 (chưa tới bước)
  A1 có (lỗ: mac_dinh null không ca) · A2 có · A3 có (lỗ: cận trên kỳ SỐNG) · B1 có · B2 có · B3 có (K2b, K2c, K3) · C1 có (390 px chưa tới bước) ·
  C2 có (lỗ: cận trên ngày, chốt cũ không da_dung) · D1 có (20 đạt / 61 hỏng) · D2 có (--day-du PASS 146) · D3 có (25/25 BẮT, có đối chứng) ·
  D4 chưa tới bước.
CHƯA SOÁT ĐƯỢC: tên nhóm thật trên Turso (042 chỉ khớp đúng "rau củ quả" sau gonTen + hạ chữ — "Rau củ", "Rau, củ, quả" KHÔNG được 5%); giao diện
  390 px + ba thao tác thử tay; node tu_chay/cong.js chay; /soat-bao-mat; khôi phục tệp sao lưu cũ (chỉ đọc code).
BÀI HỌC:
- KHOÁ — cửa sổ (mốc id, khoảng ngày, trần N ngày) phải có ca cho CẢ HAI cận, mỗi cận một ca đặt sự kiện ngay ngoài cận + đột biến gỡ cận. Vòng 1 đã ra
  bài học này nhưng vòng sửa chỉ vá đúng cận người soát nêu; hai cận trên cùng khuôn vẫn sống → K4 áp cho chính bài học: sửa một cận thì grep mọi cửa sổ.
- KHOÁ — ca đã DỰNG tình huống (BG2 bán lúc màn mở, "thuộc kỳ sau") phải KIỂM kết quả của tình huống đó. Dựng mà không kiểm là ca chết.
- KHOÁ — mỗi lời hứa trong chú thích ("lạ = theo cấp trên", "kiểm HẾT rồi mới ghi", "chốt cũ → —", "null = về mặc định") cần một ca + một đột biến;
  không có thì đổi chú thích thành CHƯA KIỂM.
- NGUYÊN TẮC (K3) — ca "phải KHÔNG X" cho chữ hiển thị (Diễn biến) phải kiểm cả VẮNG MẶT chữ ở dòng không lệch, không chỉ cờ chu_y.
- NGUYÊN TẮC (K1) — sau vòng sửa, sửa luôn bảng / số trong các mục cũ của trang_thai.md, không chỉ thêm mục mới bên dưới.
```

## Vòng sửa 2
Áp bài học vòng 1 cho MỌI cửa sổ / lời hứa trong file (K4 cho chính bài học), không chỉ chỗ người soát nêu:
- Cận trên kỳ: ca **H14b** (BG2 bán lúc màn R5 đang mở → đã dùng của R5 = 0 — ca đã dựng từ vòng 1 nay KIỂM kết quả) · VS-KY-CAN-TREN.
- Cận khoảng ngày của bảng: ca **H18h** (đến = 01.12 gồm chốt 01.12; từ = 01.12 bỏ chốt 20.11) · VS-BANG-CAN-TREN · VS-BANG-CAN-DUOI.
- Trần 366 ngày: ca **H20b** (đúng 366 → 200, 367 → 400) · VS-366-HUT · VS-366-NOI.
- `mac_dinh: null` = về 3: ca **H19g** · VS-MAC-DINH-KHONG-XOA. Ghi nửa chừng: ca **H19h** (mặc định + nhóm hợp lệ + một nguyên liệu 404 → không đổi gì) ·
  BV-ROLLBACK.
- `trong_muc` cần |lệch| > 0: ca **K1b** (kiểm đúng hết → chi tiết KHÔNG có "hao hụt trong mức", không dòng nào trong_muc) · VS-TRONG-MUC-0.
- Chốt cũ thiếu da_dung: ca **H26c** (đã dùng / % = null, hao hụt + tiền vẫn tính) · VS-THIEU-DA-DUNG-0. (Đột biến của người soát `if (false)` cho vế này
  là TƯƠNG ĐƯƠNG: `Number(undefined)` = NaN → JSON `null` → cùng phản hồi.)
- Đọc phòng thủ: ca **H27** (khoá mặc định "abc" → 3; nhóm 150 → bỏ qua, theo mặc định) · VS-HOPLE-THO.
- Kẹp 0: ca **H12i** (chủ quán sửa GIẢM phiếu xuất X2 kỳ trước 800 → 600) · VS-KHONG-KEP-0.
- Đơn đặt hàng (dòng 'dat') không cộng: thêm vào ca **H12d** · VS-CONG-DAT-HANG (đột biến R-LOAI-DH của người soát SỐNG trên bài vòng 1 — vế
  `p.loai <> 'DH'` đã bỏ ở vòng sửa 1 nên khoá bằng ca).
- Bỏ vế `p.huy_luc <= mocLuc` + tham số mocLuc (TƯƠNG ĐƯƠNG — kiemKe.gocCua đã 409 phiếu huỷ sau lúc màn mở; chú thích daDungKy ghi rõ).
- CaiDatKho: tải lại sau khi lưu KHÔNG xoá ô đang sửa của phần kia; "Lưu ngưỡng" chỉ xoá ô ngưỡng, "Lưu hao hụt" chỉ xoá ô % (UI — không có bài thử
  hành vi, ghi CHƯA KIỂM; thử tay).
- Sửa lại MỌI số cũ trong trang_thai.md (bước 4–6, bảng đột biến, ngân sách) theo HEAD.
- Chạy lại bộ đột biến riêng của người soát vòng 2 (`…/scratchpad/db_rieng.py`) trên code mới: 13 BẮT · R-HUY-CAN-TREN HỎNG (vế đã bỏ) · R-THIEU-DA-DUNG
  SỐNG (tương đương — trên) · R-LOAI-DH SỐNG → đã thêm ca H12d + VS-CONG-DAT-HANG.
- Sau vòng sửa: bài **90 đạt · 0 hỏng**; gốc **21 đạt · 69 hỏng**; **37 đột biến · BẮT 37**; `npm test -- --day-du` **PASS 146 · FAIL 0 · CẢNH BÁO 1**.

## Soát độc lập — vòng 3 (lần cuối; agent mới, diff e2101b58..HEAD)
Báo cáo chép nguyên văn:
```
KHÔNG ĐẠT — chỉ còn lỗi NHẸ, làm vòng sửa 4 theo LUAT §6.5
LỖI TÌM ĐƯỢC: (đột biến tự dựng trên bản sao tạm qua ban_sao / chay của dot_bien.py — …/scratchpad/db3.py; kho không đổi, git status sạch)
- server/kho/haoHut.js:157 (`'gia' in a ? a.gia : n.gia_nhap`) — R37 `a.gia ?? n.gia_nhap` SỐNG (90/90 xanh). Thiếu ca: lúc chốt nguyên liệu CHƯA có
  giá (ảnh gia: null), SAU ĐÓ chủ quán mới nhập giá → mã hiện báo "chưa có giá" (đúng), nhưng đột biến lọt sẽ dùng giá hiện tại tính tiền mà KHÔNG cờ
  "giá hiện tại" — trái C2 ("không đoán") và quyết định 30.11. H18a chỉ kiểm ảnh ghi null; H26 chỉ kiểm đổi giá đã có. — K3 — NHẸ (không ghi tiền/ví/
  điểm, mã đúng, chỉ thiếu 1 ca + 1 đột biến trên số tiền của bảng báo cáo; nếu chủ quán coi số tiền báo cáo là "đụng tiền" thì nâng NẶNG).
- server/kho/haoHut.js:46 (`nhom != null`) — R30 `nhom ?` SỐNG: A1 hứa "0 = không cho phép hao hụt" cho CẢ ba cấp, bài chỉ có 0% cho nguyên liệu (H8);
  mất vế → nhóm 0% âm thầm thành 3%, giấu lệch. — K3 — NHẸ
- server/kho/haoHut.js:34 (`cai ?? tinh.HAO_HUT_MAC_DINH`) — R32 `cai ||` SỐNG: không ca mặc định đã cài = 0. — K3 — NHẸ
- server/kho/haoHut.js:92 (chuTrongMuc chia he_so_doi) — R11 bỏ `/ he` SỐNG: H24 chỉ dò NL A (g, hệ số 1); dữ liệu thật lưu kg (nhapSx.js:23, hiện g
  0,001) → Diễn biến ghi "Trần bì 0.024 / 0.024 g cho phép". — K3 — NHẸ (chữ hiển thị)
- server/kho/haoHut.js:156 (`|lệch| ≤ SAI_SO → continue`) — R6 xoá dòng SỐNG: không ca khoá cờ chua_co_gia / gia_hien_tai của nguyên liệu KHÔNG lệch;
  mất dòng → nguyên liệu không lệch mà chưa giá hiện "chưa có giá", đếm vào so_chua_gia. — K3 — NHẸ
- server/kho/haoHut.js:137 (chặn ngày ảo 2026-02-30) — R14 xoá vế SỐNG; lời hứa "sai → 400 NGAY_SAI" không ca. — K3 — NHẸ
- server/kho/haoHut.js:105 (`nhom` không phải mảng → 400) và :110 (`id > 0`) — R33, R17 SỐNG: hai nhánh 400 CAI_DAT_KHONG_HOP_LE không ca (id 0 ra 404
  thay vì 400; `nhom: "abc"` ra 200). — K3 — NHẸ
- viec/HAO-HUT-1/trang_thai.md:59 "Code thêm 364 dòng" — `git diff --numstat e2101b58 HEAD -- server client/src` ra 363, số từng file liệt kê cộng lại
  cũng 363. — K1 — NHẸ
NGHI NGỜ:
- R42 (`tong_tien` cộng Number(d.tien) thay `?? 0`) SỐNG nhưng TƯƠNG ĐƯƠNG (Number(null) = 0).
- HaoHut.jsx: đổi khoảng ngày mà máy chủ trả 400 → màn giữ bảng cũ (ghi khoảng cũ) dưới dòng lỗi; dòng dư hiện % âm "dư 5 g (-2%)". Giao diện.
- Phát hiện cũ vẫn mở, cần chủ quán quyết (quản lý đổi nhom_id; chỉnh tay giữa ngày; hai kiểm kê cùng mốc; chưa vào Đối soát) — đọc lại vẫn đúng.
NGHIỆM THU: 11/12 mục có bằng chứng · mục thiếu: D4 (chưa tới bước)
  A1 có (lỗ R30, R32) · A2 có (VS-… BẮT hết) · A3 có (R1, R2, R3, R29, R35, R38, R39 tự dựng: BẮT) · B1 có (kiemKe.js:203–206, :218–223) · B2 có
  (duong.js:479, H17) · B3 có (K2b, K2c, K3; kiemKe.js:203) · C1 có (390 px chưa kiểm) · C2 có (lỗ R37, R6, R14) · D1 có (21 đạt · 69 hỏng) · D2 có
  (--day-du PASS 146) · D3 có (37/37 BẮT; tự dựng 33: BẮT 25 · SỐNG 8 — 7 thật, 1 tương đương R42) · D4 chưa tới bước.
  Đã soát ổn: K4 mọi INSERT kho_phieu_dong (banHang.js:111; duLieu.js:178, :206, :233; phatSinh.js:114, :146; kiemKe.js:104; nhapHang.js:37, :67;
  duLieu.js:176, :331), huỷ (banHang.js:131; duLieu.js:279, :298), đơn trừ / trả kho (orders.js:1139, :1765, :1921); mọi chỗ đọc anh; mọi đường ghi %
  (PUT /hao-hut, 042, PUT /settings chỉ chủ quán + hopLe; COT_NL, PUT /nhom không có cột; nhapSx.js:174 INSERT OR IGNORE). Tiền / bảo mật: PUT chỉ chủ
  quán, giao dịch + rollback; GET chủ / quản lý (R20, R21 BẮT); giá từ CSDL; nhân viên không đọc được anh; file Cấm không đổi. K1 khớp (90 ca, 21/69,
  37/37). P1: dist build cùng 7ce669bd, --day-du KHỚP.
CHƯA SOÁT ĐƯỢC: 390 px (dòng nguyên liệu Cài đặt kho thêm ô % + chữ mờ, có thể tràn); 3 thao tác thử tay; tên nhóm thật trên Turso; /soat-bao-mat,
  node tu_chay/cong.js chay; khôi phục sao lưu cũ thiếu cột (chỉ đọc code).
BÀI HỌC:
- KHOÁ — giá trị biên 0 của tham số NULL-able phải có ca ở MỌI cấp phiếu hứa; đột biến chuẩn `!= null` / `??` → truthy / `||`.
- KHOÁ — lời hứa "chưa có X → không đoán" phải có ca X null LÚC GHI rồi sau đó X có giá trị.
- NGUYÊN TẮC (K3) — chữ hiển thị có quy đổi đơn vị phải thử trên đơn vị của DỮ LIỆU THẬT (lưu kg, hiện g).
- NGUYÊN TẮC (K4 cho bài học) — khi áp "mỗi lời hứa một ca", grep MỌI `return null` / `loi(400` / nhánh cờ trong file đã vá.
```

## Vòng sửa 4 (LUAT §6.5 — lần soát cuối chỉ còn lỗi NHẸ: không ghi tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm)
Chỉ đúng các lỗi lần soát 3 nêu + ca thử + đột biến. KHÔNG đổi code chạy thật (mã đúng — chỉ thiếu ca):
- R37 giá muộn: ca **H26d** (B chốt R2 lúc chưa có giá, chủ quán nhập giá SAU → vẫn "chưa có giá", không cờ giá hiện tại) · VS-GIA-NULL-MUON.
- R30 / R32 biên 0: ca **H19i** (mặc định 0 → đang áp 0; nhóm "Nhóm không" 0 → NL G0 đang áp 0 theo nhóm) · VS-NHOM-0-TRUTHY · VS-MAC-DINH-0-OR.
- R11 đơn vị hiện: ca **H24b** ("NL Akg 24 / 24 g cho phép" — lưu kg, hiện g như dữ liệu thật) · VS-TRONG-MUC-KHONG-DOI-DV.
- R6 cờ giá dòng không lệch: ca **H18i** (BG2 không lệch lần nào, chưa giá → không "chưa có giá", không cờ giá hiện tại kể cả ở chốt cũ, tiền 0) ·
  VS-CO-GIA-KHI-KHONG-LECH.
- R14 ngày ảo: ca **H20c** (30.02, 31.11 → 400 NGAY_SAI) · VS-NGAY-AO.
- R33 / R17 thân sai: thêm vào **H19c** (`nhom: "abc"`, nguyên liệu id 0 → 400) · VS-NHOM-KHONG-MANG · VS-ID-0.
- K1: "364" → 363 (mục Ngân sách); sửa lại mọi số cũ (bước 4–6, bảng đột biến, ngân sách, bang_chung_do.txt).
- KHÔNG làm (người soát xếp NGHI NGỜ, không phải LỖI): HaoHut.jsx giữ bảng cũ khi máy chủ trả 400, dòng dư hiện % âm — ghi CHƯA KIỂM / thử tay.
- Chạy lại bộ đột biến riêng của người soát vòng 3 (`…/scratchpad/db3.py`) trên bài mới: chỉ còn R42-TONG-GOM-NULL SỐNG — TƯƠNG ĐƯƠNG (Number(null) = 0,
  người soát đã xác định).
- Sau vòng sửa 4: bài **97 đạt · 0 hỏng**; gốc **21 đạt · 76 hỏng**; **45 đột biến · BẮT 45**; `npm test -- --day-du` **PASS 146 · FAIL 0 · CẢNH BÁO 1**.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
`/soat-bao-mat` (bước 8b — phiếu ghi "có"), một agent độc lập chỉ đọc, diff e2101b58..HEAD (lý do mốc như /ra-soat), lời nhắc tiếng Anh nguyên văn +
"Tiền lệ của kho này". Số lỗ hổng trước lọc: **0** · sau lọc: **0** (không có lỗ hổng → không cần bước 3 lọc báo nhầm). Báo cáo chép nguyên văn:
```
Không có lỗ hổng.

Mình đã đọc phần thay đổi của việc này (`git diff e2101b58 HEAD`), các mục chính:
- Phân quyền, server/kho/duongHaoHut.js: route mount ở server/kho/duong.js:86, sau router.use(authenticate, …) ở duong.js:42. PUT /hao-hut dùng
  checkRole('owner') — chỉ chủ quán đổi được. GET /hao-hut và GET /hao-hut/cai-dat dùng checkRole('owner','manager') — nhân viên 403, không thấy giá nhập
  hay số tiền hao hụt.
- Đường vòng qua lối khác: không tìm thấy lối nào khác để quản lý hay nhân viên đổi %. Khoá kho_hao_hut_mac_dinh bắt đầu bằng kho_; PUT /settings chung
  chặn mọi khoá kho_* với người không phải chủ quán (server/routes/settings.js:133). PUT /nhom/:id và PUT /nguyen-lieu/:id chỉ ghi danh sách cột cố định
  (duong.js:90-91, duLieu.js:33), không có hao_hut_cho_phep → quản lý không sửa được % qua đó.
- Đếm mù: POST /kiem-ke vẫn chỉ trả { chot_id, da_chot } cho nhân viên khi kiểm kê tối (duong.js:479). Các trường mới trong ảnh chốt (da_dung, phan_tram,
  vuot, gia) không lọt ra phản hồi cho nhân viên. Diễn biến (/dien-bien) vẫn chỉ chủ quán / quản lý (duong.js:486).
- Chèn SQL: mọi giá trị qua tham số ?; ${bang} trong luuPhanTram và LOAI_DUNG là hằng trong code; id ép số nguyên dương; phan_tram kiểm 0–100 bằng regex
  rồi Number; ngày kiểm mẫu YYYY-MM-DD và đi qua tham số.
- Phía quầy (client/src): không dangerouslySetInnerHTML, không fetch trần, không innerHTML.
- Tiền: bảng Hao hụt chỉ đọc; số tiền máy chủ tự tính từ ảnh chốt và giá trong CSDL; máy khách không gửi số tiền nào lên.
Mình không chạy thử để khai thác, chỉ đọc code.
```
Lưu ý (phiên chính): quyền quản lý đổi `nhom_id` của nguyên liệu (gián tiếp đổi mức %) đã ghi ở Phát hiện — người soát bảo mật xét PUT /nguyen-lieu chỉ
theo cột hao_hut_cho_phep; đây là câu hỏi quyền nghiệp vụ cho chủ quán, không phải lỗ mã mới của việc này.

SOÁT BẢO MẬT: ĐẠT

## Phát hiện
- (cần chủ quán quyết) Chỉnh tồn tay GIỮA ngày đặt lại tồn, nhưng kỳ "đã dùng" vẫn tính từ lần KIỂM KÊ TỐI trước (đúng chữ phiếu A3) → lệch tối chỉ tính
  từ lúc chỉnh mà mức cho phép tính cả ngày → nới mức, có thể giấu thiếu hụt. Đề xuất việc sau: kỳ bắt đầu lại từ lần chỉnh tay của chính nguyên liệu đó.
- Bảng Hao hụt: một nguyên liệu có MỘT lần chốt chưa có giá → cả dòng "chưa có giá", phần đã có giá cũng không vào tổng (bảo thủ — không đoán giá).
- Bước 042 chỉ đặt 5% cho nhóm tên ĐÚNG "rau củ quả" (sau gộp khoảng trắng + hạ chữ); tên khác ("Rau củ", "Rau, củ, quả") giữ trống = 3%. Máy không đọc
  được dữ liệu thật trên Turso — thử tay (1) sẽ thấy ngay; sai thì chủ quán gõ 5 ở Cài đặt kho.
- (cần chủ quán quyết) Quản lý GIÁN TIẾP đổi được mức hao hụt: PUT /kho/nguyen-lieu/:id (duong.js:67, QUAN_LY) đổi `nhom_id` → chuyển nguyên liệu sang
  nhóm % cao. Cùng loại với quyền tắt "Kiểm hằng ngày" của quản lý (/nguong) đã có. Đề xuất: việc sau — đổi nhóm chỉ chủ quán, hoặc ghi Diễn biến khi
  quản lý đổi nhóm nguyên liệu. Không sửa ở đây (PUT /nguyen-lieu ghi đè cả dòng; Cấm đổi quyền ngoài phiếu).
- (cần chủ quán quyết) Bảng Hao hụt quy ra tiền nhưng chưa có quy tắc đối soát / chưa vào màn Đối soát (LUAT §5). Bảng là BÁO CÁO (không ghi tiền);
  đề xuất: đưa tổng tiền hao hụt tuần / tháng vào màn Đối soát ở việc sau.
- Đêm kiểm kê ĐẦU TIÊN sau khi triển khai: chốt cũ chưa có mốc → mốc theo giờ chốt (haoHut.mocTruoc) → ly bán lúc màn tối trước đang mở tính về kỳ trước
  → "đã dùng" đêm đầu hơi hụt, có thể báo thừa (an toàn). Từ đêm thứ hai đúng mốc.
- Tiền tính trên `lech` đã làm tròn 3 chữ số theo đơn vị LƯU (kiemKe ghi ảnh `gon(d.lech)` — có từ KHO-GON-1): nguyên liệu lưu kg sai tối đa 0,5 g mỗi
  lần chốt (hàng 2 triệu đ/kg ≈ 1.000 đ / lần).
- PUT /settings chung cho chủ quán ghi khoá `kho_hao_hut_mac_dinh` không kiểm 0–100 (routes/settings.js) — giá trị lạ bị bỏ qua, áp 3 (đọc phòng thủ).
- (ngoài phạm vi, không sửa) Hai lần kiểm kê tối cùng mốc mà lần đầu KHÔNG lệch dòng nào → không có phiếu KK → `kiemMoc` (`server/kho/kiemKe.js:71`)
  không chặn lần hai; có hai bản chốt cùng tối. Có từ KHO-GON-1, không đổi tiền. Với việc này: lần chốt thứ hai có "đã dùng" ≈ 0 → dòng lệch
  nào cũng bị báo (an toàn — báo thừa, không giấu).

## Cổng (bước 11.4)
- `node tu_chay/cong.js chay . 2f0d748^ HEAD viec/HAO-HUT-1` (mốc = commit `PHIEU: HAO-HUT-1` ĐẦU TIÊN, đúng lệnh skill) → **✗ CỔNG ĐỎ (CHẠY) — 12 lý do**,
  NGUYÊN dòng:
  ```
  ✗ [A16] viec/HAO-HUT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_GIAODIEN4b.js: <N>"
  ✗ [A16] viec/HAO-HUT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_GOI1.js: <N>"
  ✗ [A16] viec/HAO-HUT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_HOPDONG_KH.js: <N>"
  ✗ [A16] viec/HAO-HUT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KH1.js: <N>"
  ✗ [A16] viec/HAO-HUT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHAPI3.js: <N>"
  ✗ [A16] viec/HAO-HUT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHMUA1.js: <N>"
  ✗ [A16] viec/HAO-HUT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHMUA2.js: <N>"
  ✗ [A16] viec/HAO-HUT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHODONVI1.js: <N>"
  ✗ [A16] viec/HAO-HUT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_MATKHAU1.js: <N>"
  ✗ [A16] viec/HAO-HUT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_P3.js: <N>"
  ✗ [A16] viec/HAO-HUT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_TOPPING1.js: <N>"
  ✗ [A16] viec/HAO-HUT-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_TOPPING2.js: <N>"
  ```
  Cả 12 dòng là bài thử của VIỆC KHÁC (GIAO-DIEN-4b, MATKHAU-1, KH-MUA-1/2, TOPPING-1/2, KHO-DON-VI-1…) — chúng vào nhánh qua các lần chat GHÉP main /
  KHO-DON-VI-1 SAU commit PHIEU đầu tiên 2f0d748 (phiếu được viết lại ở e2101b58 sau lần ghép cuối). Không phải bài của việc này; máy KHÔNG ghi SỐ CA
  giả cho bài của việc khác.
- `node tu_chay/cong.js chay . e2101b58 HEAD viec/HAO-HUT-1` (mốc = commit PHIEU sau lần ghép cuối = đúng phần việc này) → **✓ CỔNG CHẠY ĐẠT**
  (ở HEAD 1e98c906, cây sạch).
- Đề xuất cho chủ quán / chat: khi PR mở vào main, cổng tự lấy `merge-base` với main → bài của việc khác đã vào main sẽ không còn trong diff; nếu
  KHO-DON-VI-1 (#118) chưa gộp main thì PR này còn kéo theo thu_KHODONVI1.js — nên gộp #118 trước.

## Bài học
Sự cố của việc này: 3 vòng soát đều KHÔNG ĐẠT vì bài thử hở (không lỗi mã nào ở đường tiền / quyền); 14 lần người gác chặn (6 của phiên chính:
SED-I, B-PHANTICH ×2, B-DICHCHU, GIT-ADD; còn lại của agent soát); bài thử sập nền 1 lần (tên chuẩn trùng); ngân sách vượt (363 / ~300 dòng code,
479 / ~350 dòng thử); cổng đỏ vì mốc PHIEU đầu nằm trước các lần ghép.
- **KHOÁ** (đề xuất — ngoài Phạm vi: `tu_chay/skill_lam_viec.md`, `tu_chay/lenh_ra_soat.md`, `tu_chay/lenh_soat_bao_mat.md`, `tu_chay/cong.js`) — mốc
  "commit PHIEU ĐẦU TIÊN" sai khi chat GHÉP việc khác vào nhánh rồi viết lại phiếu: /ra-soat đưa người soát 126 file của việc khác, cổng đỏ 12 dòng A16
  của bài việc khác. Đề xuất: mốc = commit `PHIEU:` CUỐI CÙNG đứng sau commit "Ghep …" cuối (hoặc cổng loại file có ở cả hai phía của commit ghép);
  ca đỏ: nhánh giả có PHIEU → Ghep (thêm thu_X.js của việc khác) → PHIEU → commit việc → cổng phải không đòi SỐ CA thu_X.js.
- **NGUYÊN TẮC** (đề xuất thêm vào K3 `KHUON_LOI.md` — ngoài Phạm vi; KHUON_LOI đang dài, gộp vào mục K3 sẵn có, không mở mục mới) — "Mỗi CẬN của
  mọi cửa sổ (mốc id, khoảng ngày, trần N ngày, giờ huỷ) và mỗi BIÊN 0 của tham số NULL-able ở MỌI cấp phiếu hứa → một ca đặt sự kiện ngay ngoài
  cận + đột biến gỡ cận. Ca đã DỰNG tình huống phải KIỂM kết quả của nó. Chữ hiển thị có quy đổi đơn vị thử trên đơn vị của dữ liệu thật. Áp một bài
  học của người soát thì grep MỌI cửa sổ / `return null` / `loi(400` / nhánh cờ trong file đã vá, không chỉ chỗ được nêu." Đã gây: HAO-HUT-1 vòng 1
  (cận dưới huỷ), vòng 2 (2 cận trên + 7 lời hứa), vòng 3 (biên 0 nhóm / mặc định, giá muộn, đơn vị kg) — mỗi vòng chỉ vá đúng chỗ được nêu.
- **NGUYÊN TẮC** (đề xuất thêm vào K4 — ngoài Phạm vi) — "Khoá quyền đổi một tham số theo CẤP (nguyên liệu → nhóm) thì rà cả đường đổi QUAN HỆ cấp
  (đổi nhom_id), không chỉ đường ghi giá trị." Đã gây: HAO-HUT-1 — quản lý không đổi được % nhưng chuyển được nguyên liệu sang nhóm % cao (Phát hiện).
- **BỎ** — người gác chặn SED-I / B-PHANTICH / B-DICHCHU / GIT-ADD: luật đã có và đã chặn đúng; làm lại đúng dạng, không mất gì.
- **BỎ** — bài thử sập nền vì "NL Bd" / "NL BD" trùng tên chuẩn: lỗi dựng dữ liệu một lần, sửa ngay.
- **BỎ** — "cập nhật lại MỌI số sau vòng sửa" (người soát vòng 2 nêu): đã có ở `KHUON_LOI.md` (bổ sung 11.11, K1); máy vi phạm một lần, không thêm luật.
- Dọn: không đề xuất xoá lời dặn nào (chưa có phép kiểm làm thay cho các NGUYÊN TẮC trên).

## Báo cáo 7 mục
```
VIỆC:        HAO-HUT-1 — Hao hụt cho phép khi kiểm kê cuối ngày: trong ngưỡng máy tự ghi, vượt ngưỡng mới báo; bảng hao hụt quy ra tiền
ĐÃ SỬA:      server/kho/tinh.js — HAO_HUT_MAC_DINH = 3 + hàm thuần haoHutQuaNguong (thiếu / dư cùng luật, không dùng mà lệch luôn báo)
             server/kho/haoHut.js (mới) — % 3 cấp (nguyên liệu → nhóm → mặc định, đọc phòng thủ), "đã dùng" theo kỳ (ban + xuat, đã duyệt + chờ duyệt,
               (mốc kiểm kê tối trước, mốc này], trừ phiếu kỳ trước huỷ / sửa sau lần chốt trước, kẹp 0), ảnh chốt thêm moc / da_dung / phan_tram /
               vuot / trong_muc / gia (giá LÚC KIỂM), lưu % (chỉ chủ quán, kiểm hết rồi ghi), bảng Hao hụt (tiền làm tròn một lần mỗi nguyên liệu)
             server/kho/duongHaoHut.js (mới) + server/kho/duong.js (1 dòng mount) — GET /kho/hao-hut, GET /kho/hao-hut/cai-dat (chủ / quản lý), PUT
               /kho/hao-hut (chủ quán, giao dịch + rollback)
             server/kho/kiemKe.js — luuKiem: chỉ kiểm kê tối + nguyên liệu chấm ngưỡng; chuY chỉ khi vượt / thành phẩm lệch; chi tiết "hao hụt trong mức"
               và "(thiếu x% đã dùng / cho phép y%)"; phiếu KK, tồn, đếm mù, bàn giao, thành phẩm KHÔNG đổi
             server/nang_cap/042_hao_hut.js (mới) — 2 cột hao_hut_cho_phep (chỉ THÊM), nhóm "rau củ quả" trống → 5
             client/src/pages/Kho/CaiDatKho.jsx — ô % mặc định, % từng nhóm, ô % cạnh ngưỡng từng nguyên liệu, chữ mờ "đang áp", chỉ chủ quán sửa
             client/src/pages/Kho/HaoHut.jsx (mới) + index.jsx — tab "Hao hụt" (chủ / quản lý): 7 / 30 ngày / khoảng ngày
             client/dist/** — build lại; kiem_tra_truoc_khi_giao.js — chạy thu_HAOHUT1.js
BÀI THỬ:     cong_cu/thu_HAOHUT1.js (97 ca) chạy trên cây gốc e2101b58 → ĐỎ 21 đạt · 76 hỏng (H1, H3, H5, H7–H11, H12a–i, H13–H15, H18–H21, H24, H26,
             H27 …); sau khi vá → XANH 97 đạt · 0 hỏng. Đột biến viec/HAO-HUT-1/dot_bien.py: đối chứng xanh, 45 / 45 BẮT. npm test -- --day-du:
             PASS 146 · FAIL 0 · CẢNH BÁO 1 (cũ: packages.js:196). Cổng (mốc e2101b58): ✓ CỔNG CHẠY ĐẠT. SOÁT BẢO MẬT: ĐẠT (0 lỗ hổng).
ĐÃ RÀ K4:    grep "INSERT INTO kho_phieu_dong" server/kho → 8 loại dòng (ban, xuat, phat_sinh, kiem_ke, nhap, dat, thanh_pham, ket_qua), mỗi loại một ca
             cộng / không cộng (H12a–i, H13a–d); grep "INSERT INTO kho_chot" → 2 chỗ (kiemKe :208 đổi, :248 chỉnh tay giữ); chỗ đọc kho_chot.anh → 5 chỗ,
             đều bỏ qua khoá lạ; grep "chuY\|ghiDienBien" kiemKe.js → 3 chỗ (:143 giữ, :214 đổi, :245 giữ); đường ghi % → PUT /hao-hut, 042, PUT
             /settings (chỉ chủ quán, đọc phòng thủ H27); huỷ / sửa / từ chối phiếu → trừ phiếu huỷ (H12g, H12h, H12i).
CHƯA KIỂM:   - Giao diện 390 px (dòng nguyên liệu ở Cài đặt kho thêm ô % + chữ mờ — có thể chật) và hành vi màn (lưu ngưỡng không xoá ô % chưa lưu,
               HaoHut.jsx giữ bảng cũ khi máy chủ trả 400, dòng dư hiện % âm) — chỉ dò mã nguồn, chưa có bài thử hành vi.
             - Tên nhóm thật trên Turso: bước 042 chỉ khớp đúng "rau củ quả" — không đọc được dữ liệu thật.
             - Khôi phục bản sao lưu cũ thiếu 2 cột: chỉ đọc code (backup.js chèn theo cột của tệp → NULL = theo cấp trên), không chạy.
             - K3 thành phẩm: "đã dùng" tra theo id nguyên liệu nên áp ngưỡng nhầm cho thành phẩm là tương đương (trừ khi id trùng) — K3 chỉ khoá bằng
               "ảnh thành phẩm như cũ".
             - Ca H12f (dòng gói `xuat` mang san_pham_id) không viết — câu lọc d.nguyen_lieu_id nên tương đương.
             - Đêm kiểm kê ĐẦU TIÊN sau triển khai dùng mốc theo giờ (chốt cũ chưa có mốc) — có thể báo thừa một đêm.
             - Thử tay trên điện thoại (bạn làm): (1) Kho › Cài đặt kho: thấy "Hao hụt cho phép mặc định" trống = 3%, nhóm Rau củ quả 5%;
               (2) bán vài ly cà phê, tối Kiểm kê gõ thiếu 1–2 g → Diễn biến không có dòng cam; gõ thiếu nhiều → có dòng cam kèm %;
               (3) Kho › Hao hụt › 7 ngày → dòng cà phê có tiền.
GIT:         1e98c906 HAO-HUT-1: soat bao mat — 0 lo hong, SOAT BAO MAT: DAT
             efa8e3c3 HAO-HUT-1: vong sua 4 — bang chung do (97 ca, goc 21/76), 45 dot bien BAT, SOAT LAN CUOI: chat soat thay
BÀI HỌC:     KHOÁ 1 · NGUYÊN TẮC 2 · BỎ 3 — chi tiết ở ## Bài học
```
Nghiệm thu (đếm đủ 12 mục):
- A1 — H10, H19a–i, H8, H9, H11a–c, H25, H27 (cài % 3 cấp, chỉ chủ quán, 0–100, 400 CAI_DAT_KHONG_HOP_LE, null = cấp trên, 0 là giá trị thật, bước 042).
- A2 — H1–H6, H5/H5b (kg), hằng số A2; tinh.haoHutQuaNguong.
- A3 — H12a–i, H13a–d, H14, H14b, H15a–c (đã dùng: loại dòng, chờ duyệt, kỳ hai cận, huỷ / sửa, mốc chốt cũ).
- B1 — B1 ×2, H16a/b, H24, H24b, H2b, H6b, H23, K1b.
- B2 — H17 (nhân viên chỉ nhận { chot_id, da_chot }, không bắt ghi chú).
- B3 — K2a, K2b, K2c, K3.
- C1 — H21a–d (CaiDatKho đủ ba cấp, ô khoá khi không phải chủ quán, NguyenLieu.jsx không đổi — quyết định 30.11); 390 px: thử tay.
- C2 — H18a–i, H20, H20b, H20c, H26, H26b–d, H21e/f.
- D1 — bang_chung_do.txt (gốc 21 đạt · 76 hỏng) · SỐ CA 97.
- D2 — K1, K2a–c, K3; npm test chạy thu_KHOGON1 / KHOGON2 / KHODONVI1 xanh.
- D3 — dot_bien.py 45 / 45 BẮT (8 đột biến phiếu: VS-TREN-TON, VS-KHONG-DUNG-BO-QUA (thay), VS-CHI-THIEU, VS-BO-SAI-SO + VS-NHO-HON-KHONG-SAI-SO
  (thay), VS-CONG-PHAT-SINH, VS-NHOM-TRUOC, VS-AP-THANH-PHAM, VS-AP-BAN-GIAO).
- D4 — /soat-bao-mat ĐẠT · /ra-soat 3 vòng + vòng sửa 4 (chat soát thay) · npm test --day-du xanh · cổng mốc e2101b58 ĐẠT (mốc 2f0d748: 12 ✗ A16 của
  bài việc khác — ghi trên) · thử tay 3 thao tác: chủ quán làm.

## Chat bàn 43 soát lần cuối + ghép main (01.12 sáng)
- Đọc diff e2101b58..15afc60b (kiemKe.js chỉ đổi phần báo, haoHut.js, duongHaoHut.js, 042). Đồng ý; Q2 giá lúc kiểm + C1 % ở Cài đặt kho đúng chữ duyệt.
- Ghép main ace9f2cd (#119 KHO-MON-1) → 6b395858. Xung đột Kho/index.jsx: KHO-MON-1 đổi tab thành hai tầng (TAB_CHINH / TAB_THIET_LAP, hàng Thiết lập chỉ chủ /
  quản lý) → tab "Hao hụt" vào TAB_THIET_LAP (sau Định mức), màn vẽ `tab === 'haohut' && quanLy && <HaoHut />`. Sửa theo: H21e (regex chỗ mới), đột biến BV-TAB
  (gỡ `quanLy &&` — BẮT, có đối chứng 97/0), thu_KHOMON1 D1b danh sách trắng tab Thiết lập thêm "Hao hụt" (LUAT §6.7; SỐ CA 121 ghi bang_chung_do).
  client/dist build lại. Bước nâng cấp 041 (KHO-MON-1) · 042 (việc này) không trùng.
- Chạy riêng trên 6b395858: thu_HAOHUT1 97/0 · thu_KHOMON1 121/0 · thu_KHOGON1 145/0 · thu_KHOGON2 95/0 · thu_KHODONVI1 62/0.
  `--day-du`: 146 đạt · 1 hỏng = thu_NDAPI1 (lỗi riêng hộp cát — express; hỏng y hệt trên main) · dist KHỚP src.
- Phát hiện của máy (quản lý đổi nhóm để nới %, chỉnh tay giữa ngày, Đối soát, tên nhóm 042): chat đưa chủ quán quyết — không chặn gộp.

HEAD ĐÃ KIỂM: 6b395858
