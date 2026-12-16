# KHO-2c — trạng thái

## Bước 1 — đối chiếu bản chụp (16.12.2026)
- Nhánh: `viec/KHO-2c`; cây sạch.
- `git fetch origin viec/KHO-2c` → HEAD `0bbbfc7` · FETCH_HEAD `0bbbfc7` (bằng nhau → không kéo).
- `git log --oneline -3`:
  ```
  0bbbfc7 PHIEU: KHO-2c — sửa phiếu nhận hàng khi lô đã dùng một phần
  f0a7bce Merge pull request #234 from pos-tuquyduong/viec/GIO-O-1
  038b350 Merge pull request #233 from pos-tuquyduong/viec/SO-QUYET-DINH-8
  ```
- Có commit `PHIEU: KHO-2c` → đi tiếp.

## Bước 2–3
- Đã đọc phiếu, `QUYET_DINH_CHU_QUAN.md` mục Kho (dòng 31.10 KHO-2c, KHO-2b; dòng KHO-THE-1 1A), code `server/kho/duong.js`
  (`/phieu/:id/huy`, `/phieu/:id/sua`), `duLieu.js` (`huyPhieu`, `suaPhieu`, `loThanhPhamDaBiTru`, `conLaiTheoLo`, `ghiKho`, `docPhieu`),
  `nhapHang.js`, `kiemKe.js`, `loNguyenLieu.js`, `theNguyenLieu.js`, `client/src/pages/Kho/XemPhieu.jsx`, bài thử `thu_KHO2b.js` (E6, F6), `thu_KHOTHE1.js` (A5).
- Kế hoạch: `viec/KHO-2c/ke_hoach.md`. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG.

## Phát hiện
- Phiếu nghiệm thu 5 ghi "không tự đổi giá nhập ở màn Nguyên liệu (luật 31.10)" — luật này đã được chủ quán ĐỔI ngày 01.12 (KHO-THE-1 1A: giá nhập + hạn
  của nguyên liệu theo lô nhận mới nhất — `QUYET_DINH_CHU_QUAN.md` dòng "Kho · KHO-THE-1 1A (đổi 31.10)", `server/kho/nhapHang.js` đầu file,
  `server/kho/loNguyenLieu.js` `capNhatGiaHan`). Sổ quyết định thắng → kế hoạch GIỮ hành vi KHO-THE-1 1A, không đụng. Ghi ở ke_hoach.md mục Q2.

## Soát kế hoạch (agent độc lập, chỉ đọc)
- 1 LỖI: thiếu ca huỷ phiếu ĐÃ sửa khi phần đã dùng nằm ở lô cũ (nghiệm thu 3) → thêm C9b + đột biến `VS-HUY-KHONG-CHUOI`, `phanDaDung` theo chuỗi ở cả huỷ lẫn sửa.
- NHẸ (đã đưa vào ke_hoach.md §9): chuỗi dùng `chuoiDon`; lô của phiếu = `kho_lo.phieu_id`; phiếu chờ giữ lô (phát sinh hết hạn) tính vào "đã dùng"; Q4 nói đủ
  mọi đường trả hàng về lô cũ; `tru_cuoi` lọc dòng chuyển; đăng ký bài mới trong `kiem_tra_truoc_khi_giao.js`; đột biến ranh giới theo biểu thức có sai số;
  ranh giới thành phẩm; thêm đột biến chia khác loại / `da_dung`.
- Không ra ngoài Phạm vi, không phạm Cấm (agent rà).

## Đang chờ
**CHỜ CHỦ QUÁN DUYỆT KẾ HOẠCH** (phiếu dặn). Câu cần xác nhận: Q1–Q4 trong `ke_hoach.md` §1 (Q4 nói đủ ở §9 mục 6).

## Làm tiếp (tiep) — 16.12.2026
- Bước 1: nhánh `viec/KHO-2c`, cây sạch; HEAD `4bdf455` · FETCH_HEAD `4bdf455` (bằng nhau). `git log --oneline -3`:
  ```
  4bdf455 PHIEU: KHO-2c — chat duyệt kế hoạch
  801537b KHO-2c: kế hoạch (chờ duyệt) + trạng thái
  0bbbfc7 PHIEU: KHO-2c — sửa phiếu nhận hàng khi lô đã dùng một phần
  ```
- Kế hoạch đã duyệt (phiếu, mục "Chat POS bàn 51 duyệt kế hoạch"): Q1 luật chung mọi phiếu có lô · Q2 giữ KHO-THE-1 1A · Q3 giữ giá vốn lịch sử · Q4 chấp nhận + Phát hiện.
- Bài thử trước: `cong_cu/thu_KHO2c.js` commit 8e42fb2 TRƯỚC khi vá. Bằng chứng đỏ: `viec/KHO-2c/bang_chung_do.txt` — trên gốc 4bdf455 (sau vòng sửa 1):
  thu_KHO2c 10 đạt · 27 hỏng; thu_KHO2b 77 đạt · 2 hỏng (E6, F6 đổi theo luật 31.10 đã duyệt — bài sửa thường, LUAT §6 mục 8). Sau vá: 37/0 và 79/0.
- Kho nông: `npm test` lần đầu đỏ 4 bài (thu_BH2, thu_SAOLUUDEM1, thu_NDAPI1, thu_INCHU1) vì thiếu commit cbbb809 trong lịch sử → `git fetch -q --unshallow
  origin viec/KHO-2c` (chỉ tải lịch sử), chạy lại: BH2 100/0 · SAOLUUDEM1 40/0 · NDAPI1 90/0 · INCHU1 15/0. Không do bản vá.
- `npm test -- --day-du` (HEAD 89df831, trước vòng sửa 1): `ĐẾM (không đoán): PASS 230 · FAIL 0 · CẢNH BÁO 2`, thoát 0.

## Lệch so với kế hoạch (đã xét, ghi rõ)
- ~~§9 mục 7 (`tru_cuoi` lọc dòng chuyển) KHÔNG làm~~ — lý do cũ SAI (người soát vòng 1: thẻ ẩn lô của phiếu đã huỷ, `loNguyenLieu.js` 77 `<> 'huy'`, nên lô cũ không
  bao giờ hiện). Vòng sửa 1 ĐÃ LÀM theo kế hoạch: `tru_cuoi` bỏ dòng `chuyen_lo` + ca C18b + đột biến BV-TRU-CUOI.
- Ô số lượng KHÔNG đặt `min` (một phiếu có thể nhiều dòng cùng nguyên liệu, phần đã dùng tính theo nguyên liệu) — chỉ hiện "đã dùng X"; máy chủ chặn (409 DUOI_PHAN_DA_DUNG, ca C4).
- Đột biến VS-LO-THEO-DONG bỏ: vô hại vì `phanDaDung` lọc `luong > SAI_SO` (ghi ở đầu `dot_bien.py`).
- Bản đầu màn tự đổi giá ra đơn vị lưu (`Math.round(gia / heSo)`) — lệch `ke_hoach.md` (gửi `don_vi_gia`). Vòng sửa 1 đã đưa về đúng kế hoạch (C21a, C1b).

## Phát hiện (lúc làm)
- (Q4, chủ quán chấp nhận) Sau khi sửa, phần đã dùng đã chuyển sang lô mới; nếu sau đó huỷ / sửa phiếu đã dùng (vd phiếu xuất) thì hàng trả về LÔ CŨ (theo dòng
  gốc của phiếu xuất), không về lô mới — lô cũ có lại số dương, tồn tổng vẫn đúng. Mọi đường trả hàng về lô cũ (huỷ phiếu xuất, huỷ phát sinh, sửa phiếu xuất,
  huỷ đơn bán) đều như vậy. Không sửa trong việc này.
- (có từ trước, ngoài việc) `XemPhieu.jsx` hiện nút "Sửa" cho mọi phiếu đã duyệt không phải phiếu xuất (`(laPX || daDuyet)`), kể cả phiếu kiểm kê — máy chủ trả
  400 KHONG_SUA_DUOC (`duong.js` `/phieu/:id/sua`, `TAO` chỉ DH/PN/PS). Chưa bấm thử. Không sửa (ngoài mục tiêu); lời "không huỷ được" của phiếu kiểm kê đã không
  còn chỉ sang sửa (vòng sửa 1).
- (người soát, nhẹ) `duong.js` `traPhieu` tính `phan_da_dung` ở MỌI phản hồi phiếu (cả lúc ghi) — thêm vài truy vấn Turso. Không sai; để nguyên cho đơn giản (một
  chỗ, mọi màn cùng thấy). Đo được chậm thì chỉ tính ở GET.

## Soát độc lập — vòng 1 (`/ra-soat`, agent độc lập, HEAD 89df831) — chép nguyên văn
```
KHÔNG ĐẠT

Kết luận ngắn: phần máy chủ (dòng chuyển lô, chặn huỷ, chặn "số mới < phần đã dùng") đúng và có bài thử thật. Bài đỏ trên gốc (22 ca hỏng), có 21 đột biến. Mình chưa thấy lỗi tồn kho hay tiền ở máy chủ. Còn ba lỗi ở màn sửa phiếu nhận và trong bài thử của màn. Sửa nhanh được, nhưng mục giá nhập dính tới tiền nên mình không xếp vào loại để đó.

LỖI TÌM ĐƯỢC:
1. client/src/pages/Kho/XemPhieu.jsx:103 và :118 — giá sửa trên màn được màn tự đổi ra đơn vị lưu (`Math.round(Number(them[d.id].gia) / heSo(d))`) rồi gửi `don_gia`. Không gửi `gia` + `don_vi_gia` (grep `don_vi_gia` trong XemPhieu.jsx → 0 chỗ).
   - Kế hoạch đã duyệt (ke_hoach.md:84) ghi rõ: "gửi `don_vi_gia` — máy chủ đổi về đơn vị lưu như màn Nhận hàng, KHO-THE-1 A4".
   - Máy chủ cố ý không tin số màn tự đổi: quyCach.js:75 ghi "tinh.giaVeLuu (không tin số màn đã đổi)"; nhapHang.js:51–52 dặn cùng ý.
   - Bản vá chép lại phép làm tròn `LAM_TRON_GIA` (tinh.js:302–306) xuống màn. Điều này trái LUAT §2: "quy tắc tiền chỉ ở máy chủ", "một quy tắc — một hàm". Giá nhập ở đây chính là giá vốn.
   - Lệch kế hoạch này KHÔNG có trong trang_thai.md mục "Lệch so với kế hoạch".
   - Hôm nay số ra bằng nhau, nhưng đổi `LAM_TRON_GIA` là màn và máy chủ lệch nhau.
   - Cách gọn hơn: khi ô giá đổi, gửi `{ gia: them[d.id].gia, don_vi_gia: d.don_vi }`; khi không đổi, gửi lại `don_gia` cũ như hiện nay.
   - Khuôn: K6 (phạm luật có sẵn) + K1 (lệch kế hoạch không ghi).
2. cong_cu/thu_KHO2c.js:346–347 — ca C21 tên là "có ô giá (don_gia), hạn, ghi chú (ghi_chu)…", nhưng:
   - Phần ghi chú không kiểm được gì: `/ghi_chu/` khớp 6 lần ngay trên file gốc 0bbbfc7 (thanSua cũ đã có `ghi_chu: p.ghi_chu`).
   - Ô giá không được kiểm chút nào: không có mẫu `don_gia`, `placeholder="giá"` hay `don_vi_gia`.
   - Đột biến cho màn chỉ có BV-AN-NUT-HUY và BV-O-HAN. Xoá ô giá (dòng 269) hoặc ô ghi chú (dòng 275) thì C21 vẫn xanh.
   - Nghiệm thu 1 ở phía máy chủ đã xanh từ gốc (C1 xanh trên gốc — bang_chung_do.txt). Vậy cái mới thật của nghiệm thu 1 chính là màn, mà ô giá và ô ghi chú của màn không có phép máy nào.
   - Khuôn: K3 (tên ca nói một đằng, máy kiểm một nẻo).
3. viec/KHO-2c/trang_thai.md:49 — lý do không làm §9 mục 7 (`tru_cuoi` lọc dòng chuyển) là: "lọc đi thì lô cũ có `dung_het` rỗng". Lý do này không đứng được:
   - Thẻ nguyên liệu ẩn mọi lô của phiếu đã huỷ (loNguyenLieu.js:77 `COALESCE(p.trang_thai,'') <> 'huy'`). Lô cũ luôn thuộc phiếu đã huỷ nên không bao giờ hiện.
   - Hậu quả thật của việc không lọc chính là điều §9.7 lo: ở ca ranh giới (C3), lô mới hiện "dùng hết <giờ sửa>" (TheNguyenLieu.jsx:268).
   - Ca C18b của kế hoạch cũng bị bỏ mà không nói.
   - Khuôn: K1.
4. server/kho/duLieu.js:305 và XemPhieu.jsx:302 — lời báo "sửa số được" / "chỉ sửa số được" sai với phiếu kiểm kê (KK). Q1 đã duyệt chặn huỷ cả KK, nhưng KK không sửa được: duong.js:292 TAO chỉ có DH/PN/PS → /sua trả 400 KHONG_SUA_DUOC. Chủ quán bị chỉ sang một lối không có. Khuôn: K1/K5 (nhẹ).

NGHI NGỜ:
- duLieu.js:304 — phép chặn "đã dùng" chạy TRƯỚC câu UPDATE kiểm trạng thái. Với dữ liệu cũ trên production (phiếu nhận bị huỷ, hoặc bị sửa ở bản trước khi lô đã dùng, nên không có dòng chuyển), bấm huỷ lại phiếu đã huỷ sẽ nhận LO_DA_BI_TRU thay vì PHIEU_DA_XU_LY. Không đổi dữ liệu, chỉ sai mã lỗi.
- Ca đua C16 (thu_KHO2c.js:314–325): không có bằng chứng nhánh "xuất thắng → sửa 409 DUOI_PHAN_DA_DUNG" từng xảy ra. Nhiều khả năng lượt nào cũng là sửa thắng, vì yêu cầu sửa gửi trước. Trên gốc C16 đỏ vì thiếu dòng chuyển, không phải vì đua. Không có đột biến kiểu "đọc phần đã dùng ngoài giao dịch". Theo K3 thì 5/5 sạch chưa phải bằng chứng về đua.
- Đột biến VS-LO-THEO-DONG bị bỏ (dot_bien.py:12): mình tự lập luận lại thì gần như tương đương (dòng nhận của phiếu nhận làm tổng âm nên bị lọc `> SAI_SO`). Chỉ còn khe với lô "sống lại" của phiếu đã huỷ (Q4). Chấp nhận được, không chắc tuyệt đối.
- duong.js:223 — `tomTat` chạy ở MỌI lần trả phiếu, kể cả phản hồi của mọi lần ghi phiếu: thêm khoảng 3 lượt truy vấn Turso mỗi lần. Không sai, nhưng tốn.
- Dữ liệu cũ (phiếu đã sửa ở bản trước, lô cũ đang âm): theo lập luận thì lần sửa kế tiếp tự gom về đúng. Không có ca thử cho đường này.

NGHIỆM THU:    5/6 mục có bằng chứng đủ · mục thiếu: nghiệm thu 1 phần MÀN
- NT1: máy chủ sửa được số, giá, hạn, ghi chú → C1 (thu_KHO2c.js:131–145). Màn: ô hạn và việc ẩn nút Huỷ có C21 + đột biến; ô GIÁ và ô GHI CHÚ không có phép máy nào (lỗi 2) → thiếu một phần.
- NT2: còn = mới − đã dùng, báo "đã dùng X" → C2, C3, C4 (lời có "300 g Gừng B"), C5, C6, C7, C8 — có.
- NT3: lô đã dùng không huỷ → C9, C9b, C12d, C23b, C24 + thu_KHO2b F6/E6 — có.
- NT4: nguyên liệu và thành phẩm → C12, C12b, C12c, C13 — có.
- NT5: phiếu mới tự duyệt → C1 (`trang_thai === 'da_duyet'`); với phiếu làm thì ngầm qua việc lô mới có số. Giá nhập theo lô nhận mới nhất (Q2) → C14 — có.
- NT6: giá vốn lịch sử giữ nguyên → C15 — có.
- Các ca thử phiếu đòi (ranh giới bằng, nhỏ hơn 1 đơn vị, lớn hơn, huỷ bị chặn, thành phẩm, đua): đều có ca, nhưng ca đua yếu (xem NGHI NGỜ).

Đơn giản (mục 8):
- Bỏ phép đổi giá ở màn, gửi `don_vi_gia` cho máy chủ đổi (bớt 2 hàm `heSo` / `giaHien` khỏi đường gửi).
- duong.js:223 — chỉ tính `phan_da_dung` ở GET /phieu/:id, hoặc chỉ cho phiếu có lô (PN/PX/KK), không tính ở mọi phản hồi ghi.
- loDaDung.js:16 và :28 `require('./duLieu')` muộn hai chỗ vì vòng phụ thuộc — chấp nhận được, nhưng có thể truyền `chuoiDon` / `tenSanPham` vào.
- Ô giá hiện theo đ/g (ví dụ "12 đ/g") trong khi hoá đơn nhập ghi theo kg → dễ gõ nhầm. Gửi `don_vi_gia` cũng mở đường cho chọn đơn vị giá như màn Nhận hàng.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy lại `thu_KHO2c.js`, `dot_bien.py` (21/21 BẮT), `npm test`, `--day-du` (băm dist khớp src), `node tu_chay/cong.js chay`. Mình tin bang_chung_do.txt và trang_thai.md, không tự xác nhận.
- Chưa bấm thật trên màn (điện thoại).
- Chưa kiểm hành vi trên Turso thật (đua giao dịch từ xa).
- Chưa soát bảo mật (phiếu ghi "Soát bảo mật: có" — phần việc riêng).

BÀI HỌC:
- KHOÁ: ca đọc nguồn màn phải neo chuỗi MỚI, RIÊNG cho TỪNG ô mà tên ca hứa, và mỗi mẫu phải KHÔNG khớp trên gốc. Có thể thêm phép cổng: chạy regex của ca đọc nguồn trên file gốc, mẫu nào khớp → báo. Ở đây `/ghi_chu/` khớp 6 lần trên gốc.
- KHOÁ: đột biến cho từng ô màn hứa trong nghiệm thu (xoá ô giá, xoá ô ghi chú), không chỉ ô hạn và nút Huỷ.
- NGUYÊN TẮC (KHUON_LOI K6/K4): đường nhập giá theo đơn vị → màn gửi đơn vị, máy chủ đổi (KHO-THE-1 A4 đã có câu "không tin số màn đã đổi"). Chép phép làm tròn tiền xuống màn = hai nguồn sự thật.
- NGUYÊN TẮC (K1): lý do bỏ một mục kế hoạch đã duyệt phải kèm file:dòng chứng minh. "lô cũ có dung_het rỗng" sai vì thẻ ẩn lô của phiếu huỷ (loNguyenLieu.js:77).
- NGUYÊN TẮC (K5): luật chung "không huỷ, hãy sửa" áp cho loại phiếu không sửa được (KK) thì lời báo phải theo loại phiếu.
```

## Vòng sửa 1 (sau soát vòng 1)
- Đã kiểm lại từng điểm trong code trước khi sửa (K8 — không cho là soát bắt oan): đúng cả 4 lỗi + nghi ngờ "huỷ lại phiếu đã huỷ".
- Bài thử viết TRƯỚC (commit f96d95d), chạy trên bản vá cũ: 32 đạt · 5 hỏng (C18b, C9c, C24, C21a, C21d) — đỏ đúng chỗ.
- Sửa:
  1. `XemPhieu.jsx` `thanSua` — giá đổi → gửi `{ gia, don_vi_gia: d.don_vi }`, máy chủ đổi (`quyCach.js` `ham.gia` → `tinh.giaVeLuu`); bỏ `heSo` (dùng một lần). Ca C21a + C1b.
  2. `thu_KHO2c.js` C21 tách C21a–d, mỗi mẫu là chuỗi mới riêng của từng ô (không khớp trên gốc — bằng chứng: cả 4 ca đỏ trên 4bdf455) + đột biến BV-O-GIA,
     VS-GIA-MAN-DOI, BV-O-GHI-CHU, BV-GUI-GHI-CHU, BV-LOI-KK-MAN.
  3. `loNguyenLieu.js` `tru_cuoi` bỏ dòng `chuyen_lo` (đúng §9.7). Ca C18b + BV-TRU-CUOI.
  4. `duLieu.js` `huyPhieu` — lời phiếu kiểm kê không chỉ sang sửa (C24 siết; C9 khoá lời phiếu nhận vẫn chỉ sang sửa) + `XemPhieu.jsx` cùng ý (C21d).
  5. `duLieu.js` `huyPhieu` — chặn "đã dùng" chỉ khi phiếu còn hiệu lực; phiếu đã huỷ → PHIEU_DA_XU_LY như cũ (C9c + BV-HUY-DA-HUY).
- K4: grep `so_luong < 0` trong server/kho + server/routes → 1 chỗ (tru_cuoi, đã sửa); grep "sửa số được" → 2 chỗ (duLieu, XemPhieu), đã sửa cả hai.
- Không làm (ghi lý do): C16 đua — giữ như cũ, ghi CHƯA KIỂM (giao dịch `BEGIN IMMEDIATE` xếp hàng, nhánh "xuất thắng" chưa có bằng chứng xảy ra);
  `tomTat` ở mọi phản hồi — Phát hiện; chọn đơn vị giá kg/g trên màn sửa — ngoài phiếu.
- Sau sửa: thu_KHO2c 37 đạt · 0 hỏng; bộ đột biến 30/30 BẮT; build `client` → `index-CDZPgqsX.js`.

## Chỗ vá → đột biến (`viec/KHO-2c/dot_bien.py`, chạy từng tên được, có ĐỐI CHỨNG)
| Chỗ vá | Đột biến (ca bắt) |
|---|---|
| `tinh.js` `chiaPhanDaDung` — chặn số mới < đã dùng (ranh giới bằng / sai số) | VS-CHAN-CA-BANG (C3) · VS-SAI-SO-RONG (C4) · BV-CHAN-DUOI (C4) |
| `tinh.js` `chiaPhanDaDung` — chia đúng nguyên liệu | VS-CHIA-KHAC-LOAI (C6) |
| `loDaDung.js` `chuyenPhanDaDung` — ghi dòng chuyển (+ lô cũ, − lô mới) | BV-CHUYEN (C2) · VS-CHI-BU-LO-CU (C2) |
| `loDaDung.js` — lô mới theo hạn gần trước (FEFO) | VS-LO-MOI-SAI-THU-TU (C8) |
| `loDaDung.js` `phanDaDung` — theo cả chuỗi sửa | VS-BO-CHUOI (C7) |
| `loDaDung.js` — cả thành phẩm | VS-CHI-NGUYEN-LIEU (C12) |
| `loDaDung.js` — phiếu chờ duyệt giữ lô | VS-KHONG-TINH-GIU (C23) |
| `duLieu.js` `huyPhieu` — lô đã dùng không huỷ (mọi phiếu có lô, theo chuỗi) | BV-CHAN-HUY (C9) · VS-HUY-CHI-THANH-PHAM (C9) · VS-HUY-KHONG-CHUOI (C9b) |
| `duLieu.js` `huyPhieu` — chỉ phiếu còn hiệu lực (vòng sửa 1) | BV-HUY-DA-HUY (C9c) |
| `duLieu.js` `huyPhieu` — lời theo loại phiếu (vòng sửa 1) | BV-LOI-KK (C24) · VS-LOI-KHONG-CHI-SUA (C9) |
| `loNguyenLieu.js` `tru_cuoi` — bỏ dòng chuyển (vòng sửa 1) | BV-TRU-CUOI (C18b) |
| `duong.js` sửa DH/PN/PS — không chặn khi sửa + chuyển phần đã dùng | VS-SUA-CUNG-CHAN (C1) · BV-CHUYEN-PN (C2) |
| `duLieu.js` `suaPhieu` (PX/làm) — không chặn khi sửa + chuyển | VS-SUA-PX-CUNG-CHAN (C12) · BV-CHUYEN-PX (C12) |
| `duLieu.js` `docPhieu` — ẩn dòng chuyển | BV-LOC-DONG (C17) |
| `duong.js` xem phiếu — `phan_da_dung` | BV-DA-DUNG-DOC (C17) |
| `XemPhieu.jsx` — ô giá gửi theo đơn vị (vòng sửa 1) | VS-GIA-MAN-DOI (C21a) · BV-O-GIA (C21a) |
| `XemPhieu.jsx` — ô ghi chú | BV-O-GHI-CHU (C21b) · BV-GUI-GHI-CHU (C21b) |
| `XemPhieu.jsx` — ô hạn kiểu ngày | BV-O-HAN (C21c) |
| `XemPhieu.jsx` — ẩn nút Huỷ, lời phiếu kiểm kê | BV-AN-NUT-HUY (C21d) · BV-LOI-KK-MAN (C21d) |

Đủ 30 tên: VS-CHAN-CA-BANG · VS-SAI-SO-RONG · BV-CHAN-DUOI · VS-CHIA-KHAC-LOAI · BV-CHUYEN · VS-CHI-BU-LO-CU · VS-LO-MOI-SAI-THU-TU · VS-BO-CHUOI ·
VS-CHI-NGUYEN-LIEU · VS-KHONG-TINH-GIU · BV-CHAN-HUY · VS-HUY-CHI-THANH-PHAM · VS-HUY-KHONG-CHUOI · BV-HUY-DA-HUY · BV-LOI-KK · VS-LOI-KHONG-CHI-SUA ·
BV-TRU-CUOI · VS-SUA-CUNG-CHAN · BV-CHUYEN-PN · VS-SUA-PX-CUNG-CHAN · BV-CHUYEN-PX · BV-LOC-DONG · BV-DA-DUNG-DOC · BV-AN-NUT-HUY · BV-LOI-KK-MAN ·
VS-GIA-MAN-DOI · BV-O-GIA · BV-O-GHI-CHU · BV-GUI-GHI-CHU · BV-O-HAN.
Kết quả `python3 viec/KHO-2c/dot_bien.py` (HEAD b3dc39c): ĐỐI CHỨNG (bản chưa đột biến) XANH 37 đạt · 0 hỏng · TỔNG: 30/30 BẮT.
