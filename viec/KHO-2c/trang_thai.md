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

## Soát độc lập — vòng 2 (`/ra-soat`, agent độc lập, HEAD 8115e5d) — chép nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: phía máy chủ đúng. Mình rà lại chuyển lô, chặn huỷ, phép so "số mới ≥ đã dùng" và điều kiện `trang_thai` mới, không thấy lỗi tồn kho hay tiền. Tự chạy `node cong_cu/thu_KHO2c.js` (đứng một mình) ra 37 đạt · 0 hỏng. Build lại client ra thư mục tạm cũng cho đúng tên `index-CDZPgqsX.js` đang commit. Còn 2 lỗi, đều ở màn sửa phiếu nhận.
- Lỗi 1: các ca C21a–d mới chỉ dò chữ trong file. Mình dựng 6 đột biến làm hỏng hành vi thật, cả 6 đều còn xanh, trong đó có đột biến làm sửa phiếu nhận sập hẳn và đột biến làm màn bỏ qua giá đã sửa.
- Lỗi 2: có một đường mới làm sập màn.

LỖI TÌM ĐƯỢC:
1. cong_cu/thu_KHO2c.js:363–368 (C21a–d) — bài thử màn chỉ dò chuỗi, không khoá hành vi. Khuôn K3, và trái luật có sẵn KHUON_LOI "Bổ sung 11.11": "bài thử giao diện phải khoá nhánh vẽ (đột biến luôn trả null), không chỉ dò chuỗi" (K6).
   - Mình chạy đúng các regex của C21 trên XemPhieu.jsx đã đột biến (/tmp/claude-0/s/994473512959/scratchpad/c21.js). Cả 6 đột biến dưới đây vẫn cho C21a–d XANH cả bốn:
     (a) `them[d.id].gia === giaHien(d) ?` → `true ?`: màn bỏ qua giá đã sửa, gửi giá cũ. Đây là giá vốn.
     (b) `: them[d.id].han || null` → `: d.han_dung`: màn bỏ qua hạn đã sửa.
     (c) `setThem(p.loai === 'PN' ? themBanDau(dl) : null)` → `setThem(null)`: ô giá / hạn / ghi chú không hiện, và bấm "Lưu" ném TypeError ở `them.ghi_chu` (XemPhieu.jsx:117). Sửa phiếu nhận hỏng hoàn toàn mà bài vẫn 37/37.
     (d) bỏ `onChange` của ô giá; (e) bỏ `onChange` của ô ghi chú; (f) `chuDaDung` luôn false.
   - Tên C21a hứa "giá đổi thì gửi { gia, don_vi_gia }", nhưng máy chỉ kiểm chuỗi đó CÓ trong file. C21c chỉ kiểm tiền tố `han_dung: them[d.id].han ===`.
   - Cách sửa gọn: `giaHien / ngayHan / themBanDau / thanSua` là hàm thuần ở đỉnh file (XemPhieu.jsx:104–123). Bài thử cắt đoạn đó ra rồi chạy bằng `new Function`. Mình đã làm thử ~10 dòng (/tmp/claude-0/s/994473512959/scratchpad/than.js) và chạy được. Kiểm thân gửi đi trong 4 tình huống:
     - không đổi → `don_gia` cũ, `han_dung` cũ;
     - đổi giá → `gia` + `don_vi_gia`, không có `don_gia`;
     - đổi hạn;
     - đổi ghi chú.
     Thêm một ca neo `setThem(p.loai === 'PN' ? themBanDau(dl)`, và đột biến a, b, c vào dot_bien.py.

2. client/src/pages/Kho/XemPhieu.jsx:269–271 kèm :137 — đường sập màn MỚI. Khuôn K4/K7.
   - `them` khoá theo id dòng của phiếu lúc bấm Sửa. `useEffect(..., [id])` (dòng 137) không xoá `sua` / `them` khi đổi phiếu.
   - Cách tái hiện: chủ quán mở phiếu nhận B (đã thay cho A), bấm Sửa, rồi bấm "Thay cho phiếu cũ" (dòng 194, vẫn hiện khi đang sửa) → `moPhieu(A)`. Phiếu A tải xong thì `sua` vẫn còn, form vẽ `them[d.id].gia` với id dòng của A → TypeError → ErrorBoundary của màn (Layout.jsx:261).
   - Trước KHO-2c chỗ này chỉ là `sua[d.id]` = undefined, không sập.
   - Sửa gọn: thêm `setSua(null)` vào effect `[id]` (dòng 137). Cách này bịt luôn lỗi cũ là form sửa dính sang phiếu khác.

NGHI NGỜ:
- XemPhieu.jsx:119 — xoá trắng ô hạn gửi `null`; máy chủ (nhapHang.js:46, 77) đặt hạn MẶC ĐỊNH = giờ nhận + hạn của nguyên liệu, không phải "không hạn". Giống màn Nhận hàng (NhanHang.jsx:67) nên chấp nhận được, nhưng không ca nào ghi lại ý này.
- Xoá trắng ô giá gửi `{gia:'', don_vi_gia}` → quyCach.js:79 cho `gia: null` → lô không có giá. Giá nhập của nguyên liệu không bị kéo về null nhờ loNguyenLieu.js:61 (lô mới nhất CÓ giá). Đúng, nhưng không có ca.
- C1b (thu_KHO2c.js:181) gửi `gia: 15` dạng số; màn gửi chuỗi (`them[d.id].gia`). Máy chủ nhận cả hai (quyCach.js:19 `laSo`), nhưng ca "thân màn gửi" nên gửi `'15'`. C1b đỏ trên gốc chỉ vì chuỗi phiếu trước sập (500), không phải vì thiếu tính năng: máy chủ đã nhận `gia + don_vi_gia` từ KHO-THE-1. Ca này là K5, không phải bằng chứng đỏ.
- Dữ liệu nguyên liệu cũ có `don_vi_hien` trùng `don_vi_luu` (hoặc trống) mà `he_so_doi` ≠ 1: màn hiện giá theo `luong/luong_hien` (XemPhieu.jsx:104), còn máy chủ đổi theo `heSoVeLuu`, so đơn vị lưu trước (tinh.js:287) → hai bên lệch. Màn Nhận hàng có cùng lỗ (có từ trước); cotNguyenLieu (duLieu.js:29–35) không chặn cấu hình này.
- C16 (đua): vẫn chưa có bằng chứng nhánh "xuất thắng". trang_thai.md:141 đã ghi CHƯA KIỂM — đúng.
- duong.js:223, chú thích "(rỗng = huỷ được)" sai với phiếu đã huỷ / phiếu bán. Nhẹ, K1.
- trang_thai.md: kết quả `npm test --day-du` ghi ở HEAD 89df831, TRƯỚC vòng sửa 1; chưa có kết quả `node tu_chay/cong.js chay` (LUAT §6.3). Phiên chính đang chạy — cần ghi lại số mới.

K5 — luồng hợp lệ qua điều kiện mới (đã rà):
- huyPhieu `['cho_duyet','da_duyet'].includes(trang_thai)` (duLieu.js:306):
  - phiếu đã duyệt, chưa dùng → qua (C10);
  - đã duyệt, đã dùng → chặn (C9, C24);
  - đã huỷ → PHIEU_DA_XU_LY (C9c);
  - phiếu chờ DH / PS / PX → không có kho_lo (lô chỉ tạo khi duyệt: nhapHang.js:88, duLieu.js:231; KK luôn tự duyệt: kiemKe.js:103) → không bao giờ bị chặn oan;
  - phiếu bán → PHIEU_BAN_HANG như cũ (huỷ đơn bán đi banHang.js:141, không qua đây);
  - từ chối phiếu chờ (duLieu.js:291) không qua huyPhieu, không có lô.
  Không thấy chặn oan.
- Thân sửa phiếu nhận mới (đã chạy thật thanSua):
  - giữ nguyên ô giá → gửi `don_gia` cũ;
  - đổi giá → máy chủ đổi đơn vị;
  - xoá trắng → giá null;
  - ghi chú không đổi → giống cũ; xoá → null (duong.js:288 `chuHoacNull`);
  - nguyên liệu có quy cách → giá theo đơn vị hiện, `heSoVeLuu` trả `he_so_doi` trước khi tra quy cách (tinh.js:288).
  Không chặn oan. Có lệch với dữ liệu cũ (xem NGHI NGỜ).

K4 — mình đã rà:
- Mọi chỗ đọc `kho_phieu_dong` trong server/ (49 chỗ, 13 file): chỉ `loNguyenLieu.js:75` coi dòng âm là lần dùng, đã lọc `chuyen_lo`.
- haoHut.js:66 lọc theo `loai`; theNguyenLieu.js:38 cộng theo phiếu (triệt tiêu); viec.js:122 có danh sách loại cố định; kiemKe.js:30/92 cộng theo thứ / phiếu chờ (triệt tiêu / không dính); docConLaiDon (duLieu.js:425) chỉ đọc `nhap`.
- Chỉ có 2 chỗ gọi huyPhieu (duong.js:361, 384) + suaPhieu (duLieu.js:316); cả hai đường sửa đều gọi chuyenPhanDaDung.
- Chuỗi "sửa số được": 2 chỗ, đã xử lý đủ.
- Chỗ còn sót là lỗi 2: state `them` mới không được reset khi đổi phiếu.

Đường tiền (P3/P4):
- Không trường tiền nào bị tin. Giá nhập là số chủ quán gõ; máy chủ tự đổi đơn vị (quyCach.js:76–84 → tinh.giaVeLuu), màn không còn tự làm tròn (đã kiểm: không còn `Math.round` trong thanSua).
- Dòng chuyển có `don_gia` NULL (loDaDung.js:51–52).
- Giá vốn thành phẩm do máy chủ tính (duLieu.js:230).

P1:
- client/dist/index.html → `assets/index-CDZPgqsX.js`, file có trong git. Build lại vào thư mục tạm ra đúng `index-CDZPgqsX.js` + `index-_w-ShTsn.css`, khớp src HEAD. Cây vẫn sạch sau khi build.

NGHIỆM THU: 5/6 mục có bằng chứng · thiếu: NT1 phần MÀN (ô giá / hạn / ghi chú có ca nhưng không khoá hành vi — lỗi 1)
- NT1: máy chủ có (C1 thu_KHO2c.js:142, C12 :271, C1b :183). Màn chỉ dò chuỗi; đột biến "them luôn null" và "bỏ qua giá đã sửa" vẫn sống → thiếu.
- NT2: C2 :148, C3 :203, C4 :194 (lời "300 g Gừng B"), C5 :199, C6 :216, C7 :172, C8 :224 → có.
- NT3: C9 :231, C9b :177, C9c :239, C12d :280, C23b :316, C24 :327 + thu_KHO2b F6 → có.
- NT4: C12, C12b, C12c, C13 (:271–289) → có.
- NT5: C1 `trang_thai === 'da_duyet'`, C12; Q2 → C14 :151 → có.
- NT6: C15 :153 → có. Chỉ kiểm dòng xuất nguyên liệu; dòng bán thành phẩm (C13) không so giá vốn — nhẹ.
- Ca thử phiếu đòi: bằng (C3, C12c) · thiếu 1 đơn vị (C4) · lớn hơn (C5) · huỷ chặn (C9) · thành phẩm (C12) đều có. Đua (C16) yếu, đã ghi CHƯA KIỂM. "Đột biến mỗi vế": 30 đột biến phía máy chủ đủ; phía màn thiếu đột biến cho nhánh gửi của thanSua (lỗi 1).

Đơn giản (mục 8):
- XemPhieu.jsx:104 và :114: `d.luong / d.luong_hien || 1` lặp hai chỗ. Vòng sửa 1 bỏ `heSo` vì "dùng một lần", nay lại dùng hai lần → nên giữ một hàm nhỏ.
- duong.js:223: `tomTat` chạy ở mọi phản hồi phiếu, kể cả phản hồi ghi. Đã ghi Phát hiện. Gọn hơn: chỉ tính ở GET.
- loDaDung.js:16, :28: hai chỗ `require('./duLieu')` muộn vì vòng phụ thuộc. Chấp nhận được.
- Phần còn lại gọn, đúng chỗ (file mới `loDaDung.js` 58 dòng, phép thuần ở tinh.js). Không lan ra ngoài phiếu.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy `npm test`, `--day-du`, `dot_bien.py`, `node tu_chay/cong.js chay` (phiên chính dặn không chạy). Con số 30/30 BẮT là tin bang_chung_do.txt / trang_thai.md.
- Chưa bấm thật trên điện thoại. Lỗi 2 suy từ code (dòng 137, 194, 269–271), chưa tái hiện trên trình duyệt.
- Chưa kiểm hành vi đua trên Turso thật.
- Chưa soát bảo mật (phần việc riêng, phiếu ghi "có").

BÀI HỌC:
- KHOÁ: bài thử cho màn có hàm thuần (dựng thân gửi máy chủ) phải CHẠY hàm đó, cắt từ file nguồn rồi gọi, và so thân gửi đi theo từng ô đổi / không đổi. Dò chuỗi chỉ dùng cho phần JSX. Đột biến bắt buộc: "luôn nhánh không đổi" cho mỗi ô, và "state mở form = null".
- KHOÁ (gợi ý cổng): với mỗi ca đọc nguồn màn, dot_bien.py nên có ít nhất một đột biến đổi HÀNH VI mà giữ nguyên chuỗi neo. Ca vẫn xanh thì đánh dấu "ca dò chữ — không phải phép".
- NGUYÊN TẮC (KHUON_LOI K4): thêm state khoá theo id dòng của một bản ghi → rà mọi đường đổi bản ghi khi state còn sống (đổi `id` prop, liên kết trong màn); reset ở effect `[id]` hoặc đọc có `?.`.
- NGUYÊN TẮC (K3): tên ca "giá đổi thì gửi X" phải kiểm đúng lúc đổi thì gửi X. Có chuỗi X trong file không phải là bằng chứng (lần 2 cùng ca C21, sau vòng 1).
```

## Vòng sửa 2 (sau soát vòng 2)
- Kiểm lại trong code trước khi sửa: đúng cả 2 lỗi (`XemPhieu.jsx` effect `[id]` chỉ `setDl(null); tai();`; nút "Thay cho phiếu cũ" gọi `moPhieu` khi ô sửa đang mở).
- Sửa:
  1. Hàm thuần của màn sửa phiếu (`heSoHien`, `giaHien`, `ngayHan`, `themBanDau`, `chuDaDung`, `thanSua`) tách sang file mới `client/src/pages/Kho/suaPhieu.js`
     (Phạm vi `client/src/pages/Kho/**`) — bài thử nạp bằng `import()` (khuôn thu_BH2) và CHẠY: C21e ô ban đầu · C21f không đổi gì → giá / hạn / ghi chú cũ
     · C21a đổi giá → `{ gia, don_vi_gia }`, không `don_gia` · C21c đổi hạn, xoá trắng hạn → null, xoá trắng giá → `{ gia: '' }` · C21b đổi ghi chú · C21g chữ
     "đã dùng". `d.luong / d.luong_hien || 1` gom về một hàm `heSoHien` (người soát mục 8).
  2. JSX (không chạy được trong bài) — C21d neo chuỗi riêng từng chỗ: mở Sửa dựng ô từ `themBanDau`, ô giá / hạn / ghi chú có `value` + `onChange`, chữ "đã dùng",
     ẩn Huỷ, lời kiểm kê, đóng ô sửa khi đổi phiếu. Mỗi neo một đột biến.
  3. `XemPhieu.jsx` effect `[id]` thêm `setSua(null)` — đổi phiếu thì đóng ô sửa (bịt cả lỗi cũ ô sửa dính sang phiếu khác). Ca C21d + BV-DONG-SUA-KHI-DOI-PHIEU.
  4. C1b gửi `gia: '15'` (chữ, đúng dạng màn gửi). Chú thích `duong.js` / `loDaDung.js` "(rỗng = huỷ được)" → "(rỗng = lô chưa ai dùng)".
  5. `dot_bien.py`: chép thêm `client/package.json` vào bản sao (`"type": "module"` cho `import()`); 6 đột biến của người soát (a–f) thành VS-BO-QUA-GIA,
     VS-BO-QUA-HAN, VS-MO-SUA-KHONG-O, VS-O-GIA-KHONG-GO, VS-O-GHI-CHU-KHONG-GO, VS-AN-CHU-DA-DUNG / VS-CHU-DA-DUNG-RONG — đều BẮT.
- Bài mới chạy trên cây vòng sửa 1 (8115e5d): 33 đạt · 7 hỏng (C21a/b/c/d/e/f/g) — đỏ đúng chỗ. Sau sửa: 40 đạt · 0 hỏng. Đột biến 38/38 BẮT.
- Không làm (ghi lý do): C16 đua — CHƯA KIỂM; `tomTat` ở mọi phản hồi — Phát hiện; nguyên liệu cũ `don_vi_hien` trùng `don_vi_luu` mà `he_so_doi` ≠ 1
  — lỗ có từ trước ở cả màn Nhận hàng, ghi Phát hiện; giá vốn dòng bán thành phẩm (C13) chưa so — giá vốn chỉ ghi lúc trừ, không đổi bởi việc này (chuyển lô không giá).

## Phát hiện (vòng 2)
- (có từ trước, cả màn Nhận hàng) Nguyên liệu có `don_vi_hien` trùng `don_vi_luu` (hoặc trống) mà `he_so_doi` ≠ 1: màn quy giá theo `luong / luong_hien`, máy chủ
  theo `tinh.heSoVeLuu` (so đơn vị lưu trước) → hai bên lệch. Cấu hình này không bị chặn khi lưu nguyên liệu (`duLieu.js` `cotNguyenLieu`). Không sửa (ngoài việc).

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
| `suaPhieu.js` `thanSua` — giá đổi gửi theo đơn vị, máy chủ đổi | VS-GIA-MAN-DOI (C21a) · VS-BO-QUA-GIA (C21a) |
| `suaPhieu.js` `thanSua` — hạn đổi / xoá trắng | VS-BO-QUA-HAN (C21c) |
| `suaPhieu.js` `thanSua` — ghi chú đổi | BV-GUI-GHI-CHU (C21b) |
| `suaPhieu.js` `giaHien` — ô giá ban đầu theo đơn vị hiện | VS-GIA-HIEN-DON-VI-LUU (C21e) |
| `suaPhieu.js` `chuDaDung` — chữ "đã dùng" | VS-CHU-DA-DUNG-RONG (C21g) |
| `XemPhieu.jsx` — mở Sửa dựng ô; ô giá / hạn / ghi chú gõ được; hiện "đã dùng"; ẩn Huỷ; lời kiểm kê; đóng ô sửa khi đổi phiếu | VS-MO-SUA-KHONG-O · BV-O-GIA · VS-O-GIA-KHONG-GO · BV-O-HAN · VS-O-GHI-CHU-KHONG-GO · VS-AN-CHU-DA-DUNG · BV-AN-NUT-HUY · BV-LOI-KK-MAN · BV-DONG-SUA-KHI-DOI-PHIEU (đều C21d) |

Đủ 38 tên: VS-CHAN-CA-BANG · VS-SAI-SO-RONG · BV-CHAN-DUOI · VS-CHIA-KHAC-LOAI · BV-CHUYEN · VS-CHI-BU-LO-CU · VS-LO-MOI-SAI-THU-TU · VS-BO-CHUOI ·
VS-CHI-NGUYEN-LIEU · VS-KHONG-TINH-GIU · BV-CHAN-HUY · VS-HUY-CHI-THANH-PHAM · VS-HUY-KHONG-CHUOI · BV-HUY-DA-HUY · BV-LOI-KK · VS-LOI-KHONG-CHI-SUA ·
BV-TRU-CUOI · VS-SUA-CUNG-CHAN · BV-CHUYEN-PN · VS-SUA-PX-CUNG-CHAN · BV-CHUYEN-PX · BV-LOC-DONG · BV-DA-DUNG-DOC · VS-GIA-MAN-DOI · VS-BO-QUA-GIA ·
VS-BO-QUA-HAN · BV-GUI-GHI-CHU · VS-GIA-HIEN-DON-VI-LUU · VS-CHU-DA-DUNG-RONG · BV-AN-NUT-HUY · BV-LOI-KK-MAN · VS-MO-SUA-KHONG-O · BV-O-GIA ·
VS-O-GIA-KHONG-GO · VS-O-GHI-CHU-KHONG-GO · BV-O-HAN · VS-AN-CHU-DA-DUNG · BV-DONG-SUA-KHI-DOI-PHIEU.
(Vòng sửa 2 bỏ BV-O-GHI-CHU: ô ghi chú nay neo cả `value` + `onChange` trong C21d, VS-O-GHI-CHU-KHONG-GO thay.)
Kết quả `python3 viec/KHO-2c/dot_bien.py` (HEAD d70cfc1): ĐỐI CHỨNG (bản chưa đột biến) XANH 40 đạt · 0 hỏng · TỔNG: 38/38 BẮT.
