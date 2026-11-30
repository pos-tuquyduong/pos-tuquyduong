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
- `cong_cu/thu_HAOHUT1.js` viết trước, commit (có `JWT_SECRET` — luật người gác) rồi chạy trên code chưa vá: **19 đạt · 60 hỏng** (bằng chứng ở
  `bang_chung_do.txt`, cây gốc e2101b58 như cổng A11). Lần chạy đầu sập nền (tên chuẩn "nl bd" trùng giữa "NL Bd" và "NL BD") → đổi tên ca thành "Bo".
- Sau vá: **79 đạt · 0 hỏng** · `npm test -- --day-du`: **PASS 146 · FAIL 0 · CẢNH BÁO 1** (cảnh báo có từ trước: `packages.js:196` GET có lệnh ghi).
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
| haoHut.daDungKy | VS-CONG-PHAT-SINH · VS-BO-CHO-DUYET · VS-KHONG-KY · VS-KHONG-TRU-HUY | H12a · H13c · H14 · H12g |
| haoHut.bangPhanTram / docPhanTram | VS-NHOM-TRUOC · VS-KHONG-KIEM-100 | H8 · H19c |
| duongHaoHut | VS-QUAN-LY-DOI | H19b |
| 042_hao_hut | VS-DE-DA-CAI | H11b |
| kiemKe.luuKiem | BV-KIEM-KE · VS-AP-THANH-PHAM · VS-AP-BAN-GIAO · VS-BO-CHU-TRONG-MUC | B1 · K3 · K2b · H24 |
| haoHut.docBang | VS-GIA-HIEN-TAI · VS-TIEN-KHONG-TRON · VS-TIEN-TUNG-LAN | H26 · H18b · H18b |
| CaiDatKho.jsx / index.jsx | VS-O-NL-MO · BV-TAB | H21c · H21e |

Kết quả: ĐỐI CHỨNG XANH 79 đạt · 0 hỏng · **23 đột biến · BẮT 23 · SỐNG 0 · HỎNG 0 · LẠC 0**.
Hai mục D3 tương đương (≤ → <, bỏ vế không dùng mà lệch) thay bằng VS-BO-SAI-SO, VS-NHO-HON-KHONG-SAI-SO, VS-KHONG-DUNG-BO-QUA (chủ quán duyệt 30.11).

## Ngân sách
Code thêm ~365 dòng (phiếu ~300, kế hoạch ~330): haoHut.js 170 (ước 110 — thêm giá lúc kiểm + cờ giá hiện tại theo quyết định 30.11, chú thích
đầu file), CaiDatKho +53, HaoHut.jsx 57, duongHaoHut 34, 042 20, kiemKe +15, tinh +12, index +3, duong +1. Bài thử 397 dòng (ước ~350).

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

## Phát hiện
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
