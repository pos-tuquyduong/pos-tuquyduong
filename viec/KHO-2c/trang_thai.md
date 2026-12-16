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

## Soát độc lập — vòng 3 (`/ra-soat`, agent độc lập, HEAD cf84bfe) — chép nguyên văn
```
KHÔNG ĐẠT (mọi lỗi tìm được đều NHẸ, không đụng tiền / tồn kho / bảo mật → theo LUAT §6 mục 5, phiên chính tự làm vòng sửa 4)

Nói ngắn gọn: phần máy chủ và phần thân gửi đi của màn sửa phiếu đúng. Mình tự chạy `node cong_cu/thu_KHO2c.js` ra 40 đạt · 0 hỏng. Build client ra thư mục nháp cho đúng file `index-Zr2JNYmZ.js` mà kho đang giữ. Cả 38 neo đột biến khớp đúng một lần trên HEAD. Còn lại hai lỗ trong bài thử của màn (mình đã dựng đột biến cho thấy chúng còn sống) và vài việc hồ sơ phải ghi xong trước khi báo xong.

LỖI TÌM ĐƯỢC:
1. Ô giá và ô hạn bị giấu hẳn mà bài vẫn xanh — thu_KHO2c.js:388–397 (C21d), XemPhieu.jsx:246. Khuôn K3, kèm K6.
   - C21d chỉ dò chữ trong file, không khoá nhánh vẽ. Luật KHUON_LOI "Bổ sung 11.11" (BAO-1a) đòi bài thử giao diện phải khoá nhánh vẽ.
   - Cách mình thử: chép kho ra /tmp/claude-0/s/994473512959/scratchpad/c21m/, chạy đúng các phép C21a–g bằng /tmp/claude-0/s/994473512959/scratchpad/probe_c21.cjs.
   - Kết quả: đổi `{them && <>` thành `{false && <>` thì ô giá và ô hạn không bao giờ hiện, mà C21a–g cùng C21d vẫn XANH.
   - Chú thích "Phần JSX (không chạy được ở đây — thao tác tay)" ở thu_KHO2c.js:388 và trang_thai.md:250 nói quá. Kho đã có sẵn khung dựng XemPhieu.jsx bằng esbuild + React giả (thu_ANHXEM1.js:155–180, thu_HANCHO1.js:319/375). Đây là khuôn K1.
   - Cách gọn: ít nhất thêm một đột biến `{false && <>` vào dot_bien.py và ghi thẳng nó là "SỐNG — thao tác tay". Tốt hơn là vẽ thử form sửa bằng khung của ANHXEM1. NHẸ.
2. Chữ "đã dùng" của thành phẩm không có phép nào — suaPhieu.js:15 (nhánh `y.san_pham_id === d.san_pham_id`). Khuôn K3, thuộc nghiệm thu 4 phần màn.
   - C21g chỉ thử dòng nguyên liệu.
   - Đột biến `: y.san_pham_id === d.san_pham_id` → `: false` (món của form sửa phiếu làm không bao giờ hiện "đã dùng 3 phần") còn XANH (đã chạy probe).
   - Kế hoạch ke_hoach.md:85 hứa "Dòng / món có da_dung → chữ nhỏ 'đã dùng X'".
   - Thêm một ca `chuDaDung(dl, { san_pham_id })` + một đột biến. NHẸ.
3. Hồ sơ chưa đủ để báo xong (LUAT §6.3 và §6.4) — trang_thai.md. NHẸ.
   - `npm test --day-du` chỉ ghi ở HEAD 89df831 (dòng 47), trước cả hai vòng sửa.
   - Chưa có kết quả `node tu_chay/cong.js chay`.
   - Chưa có danh sách 1–3 thao tác cho chủ quán thử tay trên điện thoại. Kế hoạch ke_hoach.md:118 đã đẩy phần JSX sang "thao tác tay", nên danh sách này bắt buộc: mở Sửa phiếu nhận có lô đã dùng → thấy ô giá / hạn / ghi chú + "đã dùng X"; nút Huỷ ẩn; "Thay cho phiếu cũ" khi đang sửa thì không sập.
   - Chưa có báo cáo 7 mục.
   - Phiên chính đang chạy npm test nên có thể chỉ là chưa ghi tới.

NGHI NGỜ:
- K4, cùng khuôn với lỗi vòng 2, có từ trước — XemPhieu.jsx:115. Effect `[id]` nay đóng `sua` nhưng không xoá `nhap` (ô "Khác" của kết quả phiếu làm, khoá theo san_pham_id). Sửa phiếu làm B khi ô "Khác" đang mở → moPhieu(C) → C hiện sẵn số đã gõ cho B, bấm Lưu thì ghi vào C. Đường ít gặp, số vẫn hiện trước mắt. Nên thêm `setNhap({})` vào cùng dòng.
- Hai nhánh DH / PS của thanSua đã dời sang suaPhieu.js nhưng không bài nào chạy chúng. Ba đột biến còn XANH khi chạy cùng các phép C21 (probe):
  - bỏ nhánh DH (thân DH thành dạng `muc` của PS);
  - `p.su_co === 'het_han' && d.lo_id ?` → `false ?`;
  - lọc `> 0` → `>= 0`.

  Ca E5e ở thu_KHO2b.js:429 vẫn tự soạn thân "y như thanSua" — đúng cái lỗi bài học viec/KHO-2b/trang_thai.md:289 đã cảnh báo. Lỗ này có từ trước, không do việc này. Nay hàm đã gọi được bằng import() nên vá rẻ. Chú thích XemPhieu.jsx:14 "hàm thuần, có bài thử" chỉ đúng một phần.
- Xoá trắng ô ghi chú không có ca: đột biến `ghi_chu: them.ghi_chu || p.ghi_chu` còn XANH.
- C21d gộp 11 neo vào một ca, phần chẩn đoán để `''`. Khi ca đỏ thì không biết neo nào hỏng. Nên tách ra, hoặc in tên neo hỏng.
- C16 (đua sửa + xuất cùng lúc): nhánh "xuất thắng" vẫn chưa có bằng chứng. Đã ghi CHƯA KIỂM — đúng.
- luuSua: `ghi` gọi setDl(r) (phiếu MỚI, id dòng khác) trước setSua(null) (XemPhieu.jsx:136, 145). Không sập là nhờ React 19 tự gom các lần đổi state trong cùng chuỗi await (client/package.json: react ^19.2.0). Đúng hôm nay, nhưng là ràng buộc ngầm. Nên `setSua(null)` trước `ghi` trả về, hoặc vẽ ô bằng `them[d.id]?.gia`.

K5 — mình đã rà các luồng hợp lệ, không thấy chặn oan:
- Đổi `id` chỉ xảy ra qua moPhieu: "Thay cho phiếu cũ", "xem phiếu thay", sau khi lưu sửa, hoặc trang cha setPhieuMo. Ô sửa đóng đúng ý ở mọi đường đó.
- Tự làm mới 15 s (XemPhieu.jsx:117–121) chỉ gọi `tai` với cùng id, nên không đóng oan.
- Ảnh hoá đơn (`daDoi={tai}`), In, Duyệt khi ô sửa đang mở: cùng id, id dòng giữ nguyên, không đóng oan, không sập.
- `mau` (In thử, id=0 cố định): không ảnh hưởng.
- Thân sửa DH / PN / PS đi qua thanSua đã dời file: mã y hệt bản cũ, ngoài `heSoHien`, mà `heSoHien` cùng biểu thức.
- Phía máy chủ (huyPhieu choSua, chuyenPhanDaDung) không đổi ở vòng 2. Đã rà lại chuỗi lô (duLieu.js:413 chuoiDon chỉ đi ngược lên), dòng ket_qua của chính phiếu được loại (duLieu.js:345), phiếu chờ / bán / từ chối không có lô.

K4:
- `grep thanSua|giaHien|themBanDau|chuDaDung|veLuu(sua` toàn kho: chỉ còn suaPhieu.js và 3 chỗ dùng trong XemPhieu.jsx (14, 143, 251/258, 278). Không còn bản chép.
- 17 bài đọc XemPhieu.jsx (grep). Không bài nào dò chuỗi đã dời đi. thu_ANHXEM1 / HANCHO1 đóng gói XemPhieu.jsx bằng esbuild, phải giải được `./suaPhieu` — phiên chính sẽ thấy trong npm test.
- Chỉ còn chú thích cũ thu_KHO2b.js:429 "XemPhieu (thanSua)" (nhẹ).
- Không còn chỗ nào dùng `loThanhPhamDaBiTru`. huyPhieu được gọi ở 3 chỗ (duLieu.js:316, duong.js:361, 384), đủ.

Đường tiền (P3/P4):
- Không có trường tiền nào máy chủ tin màn gửi.
- Giá không đổi: gửi lại `don_gia` cũ do máy chủ trả. Giá đổi: gửi `{gia, don_vi_gia}` cho máy chủ tự đổi.
- Phần đã dùng do máy chủ tính (loDaDung.js:16–22). `phan_da_dung` không lộ giá.

P1:
- client/dist/index.html trỏ `assets/index-Zr2JNYmZ.js` + `index-_w-ShTsn.css`, cả hai có trong git.
- Không có thay đổi client/ nào sau d08ec3c.
- `npm run build -- --outDir <nháp>` ra file Zr2JNYmZ, `cmp` giống hệt. Cây vẫn sạch.

Đơn giản (mục 8):
- suaPhieu.js 31 dòng, đặt đúng chỗ, gọn.
- Gọn hơn được: tách C21d thành từng ca theo neo, có chẩn đoán; thêm `setNhap({})` vào effect `[id]` thay vì để state lệch.
- Không có gì lan ra ngoài Phạm vi.

NGHIỆM THU:    6/6 mục có bằng chứng (máy chủ) · thiếu phần màn của NT1 (nhánh vẽ ô — lỗi 1) và NT4 (chữ "đã dùng" thành phẩm — lỗi 2) · ca đua: CHƯA KIỂM
- NT1 Vẫn sửa được số / giá / hạn / ghi chú: C1 :142, C1b :183, C12 :271; thân màn gửi C21a/b/c/e/f :371–385 (chạy hàm thật). JSX chỉ C21d dò chữ.
- NT2 Còn = mới − đã dùng, báo "đã dùng X": C2 :148, C3 :203, C4 :194 (lời "300 g Gừng B"), C5 :199, C6 :216, C7 :172, C8 :224, C12c :277.
- NT3 Lô đã dùng không huỷ: C9 :231, C9b :177, C9c :239, C12d :280, C23b :316, C24 :327; thu_KHO2b E6 :461, F6 :494; màn BV-AN-NUT-HUY (C21d).
- NT4 Nguyên liệu và thành phẩm: C12, C12b, C12c, C12d, C13 (:271–289). Màn thành phẩm chưa có phép (lỗi 2).
- NT5 Tự duyệt + giá nhập: C1 (`da_duyet`), C14 :151 (Q2).
- NT6 Giá vốn lịch sử giữ nguyên: C15 :153.
- Ca phiếu đòi:
  - Ranh giới (bằng / nhỏ hơn / lớn hơn): C3, C12c / C4 / C5.
  - Huỷ bị chặn: C9.
  - Thành phẩm: C12, C13.
  - Đua: C16 (nhánh "xuất thắng" CHƯA KIỂM).
  - Đột biến: 38 tên, neo đúng ở HEAD.

CHƯA SOÁT ĐƯỢC:
- Chưa chạy `dot_bien.py` (38/38 BẮT), `--cay-goc` (đỏ trên gốc 4bdf455 / 8115e5d), `npm test`, `--day-du`, `node tu_chay/cong.js chay` — phiên chính dặn không chạy. Mình tin bang_chung_do.txt cho phần đỏ trên gốc.
- Chưa bấm thật trên điện thoại. React batching ở luuSua chỉ suy luận, chưa đo trên trình duyệt.
- Chưa thử đua giao dịch trên Turso thật.
- Chưa soát bảo mật (phiếu ghi "có" — phần việc riêng).

BÀI HỌC:
- KHOÁ: mỗi ca dò chữ JSX phải có trong dot_bien.py ít nhất một đột biến "giấu nhánh vẽ" (`{false && …}` / `return null`). Ca còn xanh thì cổng đánh dấu "dò chữ — không phải phép". Lần thứ 3 cùng màn C21 (vòng 1: dò chữ có sẵn trên gốc; vòng 2: thân gửi; vòng 3: nhánh vẽ).
- KHOÁ: hàm hiển thị có hai nhánh (nguyên liệu / thành phẩm) → mỗi nhánh một ca. Nghiệm thu nói "cả nguyên liệu và thành phẩm" thì bài thử màn cũng phải có cả hai.
- NGUYÊN TẮC (K4): dời một khối code thành hàm thuần thử được → mọi nhánh của khối (DH / PN / PS / het_han) có ca chạy thật. Bài cũ tự soạn thân "y như màn" chuyển sang gọi thẳng hàm.
- NGUYÊN TẮC (K4): bịt "state của bản ghi cũ còn sống khi đổi id" → rà MỌI state khoá theo id trong component (`sua`, `them`, `nhap`), không chỉ state đã gây sập.
- NGUYÊN TẮC (K1): "không chạy được trong bài" là một khẳng định. Phải grep xem kho đã có khung dựng component chưa (thu_ANHXEM1 / HANCHO1) trước khi đẩy sang thao tác tay.
```

## Vòng sửa 4 (LUAT §6 mục 5 — lần soát cuối chỉ còn lỗi NHẸ: không tiền / điểm / ví, không lộ thông tin, không ngoài Phạm vi, không file Cấm)
SOÁT LẦN CUỐI: chat soát thay
- Chỉ sửa đúng các lỗi lần soát 3 nêu (+ ca thử + đột biến). KHÔNG đổi code chạy thật ở vòng này — chỉ bài thử `cong_cu/thu_KHO2c.js` và `dot_bien.py`.
  1. Lỗi 1 (nhánh vẽ): bỏ ca neo chữ C21d; dựng màn `XemPhieu.jsx` THẬT bằng esbuild + React giả (chép khuôn `thu_ANHXEM1.js`: hook theo component, setState vẽ
     lại ở tác vụ sau như bộ lập lịch React, vẽ sập ghi `man.loi`). Ca: C21h mở phiếu nhận lô đã dùng (không nút Huỷ, chữ "đã dùng … chỉ sửa số được") ·
     C21i bấm Sửa → ô giá "10" / ô ngày "2026-12-20" / ô ghi chú "HĐ 1" + "đã dùng 300 g" · C21j gõ từng ô hiện đúng · C21o bấm Lưu → POST đúng thân
     `{ ly_do, ghi_chu, dong: [{ gia, don_vi_gia, han_dung }] }`, mở phiếu mới, ô sửa đóng · C21k đang sửa bấm "Thay cho phiếu cũ" → không sập, ô sửa đóng ·
     C21l phiếu kiểm kê không chỉ sang "sửa" · C21m (K5) phiếu nhận chưa dùng vẫn có nút Huỷ. Đột biến `{false && <>` của người soát (VS-GIAU-O) → BẮT.
  2. Lỗi 2: C21g thêm món thành phẩm (" · đã dùng 3 phần") + VS-CHU-DA-DUNG-THANH-PHAM.
  3. Nghi ngờ đã làm (rẻ, cùng khuôn): C21b2 xoá trắng ghi chú (+ VS-GHI-CHU-RONG-LAY-CU); C21n chạy nhánh DH / PS hết hạn của `thanSua` (+ VS-DH-THANH-PS,
     VS-HET-HAN-BO-LO, VS-LOC-SO-0). Batching ở `luuSua`: C21o chạy thật đường Lưu → mở phiếu mới với React giả gom setState như React 19 — xanh.
  4. Lỗi 3 (hồ sơ): ghi ở các mục dưới (kiểm, cổng, thao tác tay, báo cáo 7 mục).
- Không làm (ghi lý do): `setNhap({})` khi đổi phiếu — lỗ có từ trước ở ô "Khác" của phiếu làm (KHO-2a), đổi code ngoài các lỗi lần soát nêu → Phát hiện;
  E5e `thu_KHO2b.js` tự soạn thân "y như thanSua" — có từ trước (KHO-2b), không đổi trong việc này → Phát hiện.
- Kết quả: thu_KHO2c 48 đạt · 0 hỏng; trên gốc 4bdf455: 11 đạt · 37 hỏng; đột biến 45/45 BẮT (đối chứng xanh 48/0).

## Phát hiện (vòng 3)
- (có từ trước, KHO-2a) `XemPhieu.jsx` effect `[id]` không xoá `nhap` (ô "Khác" kết quả phiếu làm, khoá theo san_pham_id): đang gõ ô "Khác" của phiếu làm B rồi
  mở phiếu C → C hiện sẵn số đã gõ. Đề xuất: thêm `setNhap({})` cùng dòng `setSua(null)` + một ca vẽ thật (khung C21k). Không sửa ở đây.
- (có từ trước, KHO-2b) `thu_KHO2b.js` E5e tự soạn thân "y như XemPhieu (thanSua)" — nay gọi thẳng được `suaPhieu.thanSua` bằng `import()`. Đề xuất cho việc sau.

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
| `suaPhieu.js` `chuDaDung` — món thành phẩm (vòng sửa 4) | VS-CHU-DA-DUNG-THANH-PHAM (C21g) |
| `suaPhieu.js` `thanSua` — xoá trắng ghi chú; nhánh DH / PS hết hạn / lọc số 0 (vòng sửa 4) | VS-GHI-CHU-RONG-LAY-CU (C21b2) · VS-DH-THANH-PS · VS-HET-HAN-BO-LO · VS-LOC-SO-0 (C21n) |
| `XemPhieu.jsx` — ẩn nút Huỷ khi lô đã dùng (vẽ thật) | BV-AN-NUT-HUY (C21h) |
| `XemPhieu.jsx` — mở Sửa dựng ô; ô giá / ô ngày / chữ "đã dùng"; ô hiện (vẽ thật) | VS-MO-SUA-KHONG-O · BV-O-GIA · BV-O-HAN · VS-AN-CHU-DA-DUNG · VS-GIAU-O (C21i) |
| `XemPhieu.jsx` — ô giá / ghi chú gõ được (vẽ thật) | VS-O-GIA-KHONG-GO · VS-O-GHI-CHU-KHONG-GO (C21j) |
| `XemPhieu.jsx` — đóng ô sửa khi đổi phiếu (vẽ thật) | BV-DONG-SUA-KHI-DOI-PHIEU (C21k) |
| `XemPhieu.jsx` — lời phiếu kiểm kê (vẽ thật) | BV-LOI-KK-MAN (C21l) |
| `XemPhieu.jsx` — Lưu gửi thân từ ô đã gõ (vẽ thật) | VS-LUU-THAN-CU (C21o) |

Đủ 45 tên: VS-CHAN-CA-BANG · VS-SAI-SO-RONG · BV-CHAN-DUOI · VS-CHIA-KHAC-LOAI · BV-CHUYEN · VS-CHI-BU-LO-CU · VS-LO-MOI-SAI-THU-TU · VS-BO-CHUOI ·
VS-CHI-NGUYEN-LIEU · VS-KHONG-TINH-GIU · BV-CHAN-HUY · VS-HUY-CHI-THANH-PHAM · VS-HUY-KHONG-CHUOI · BV-HUY-DA-HUY · BV-LOI-KK · VS-LOI-KHONG-CHI-SUA ·
BV-TRU-CUOI · VS-SUA-CUNG-CHAN · BV-CHUYEN-PN · VS-SUA-PX-CUNG-CHAN · BV-CHUYEN-PX · BV-LOC-DONG · BV-DA-DUNG-DOC · VS-GIA-MAN-DOI · VS-BO-QUA-GIA ·
VS-BO-QUA-HAN · BV-GUI-GHI-CHU · VS-GIA-HIEN-DON-VI-LUU · VS-CHU-DA-DUNG-RONG · VS-CHU-DA-DUNG-THANH-PHAM · VS-GHI-CHU-RONG-LAY-CU · VS-DH-THANH-PS ·
VS-HET-HAN-BO-LO · VS-LOC-SO-0 · BV-AN-NUT-HUY · BV-LOI-KK-MAN · VS-MO-SUA-KHONG-O · BV-O-GIA · VS-O-GIA-KHONG-GO · VS-O-GHI-CHU-KHONG-GO · BV-O-HAN ·
VS-AN-CHU-DA-DUNG · BV-DONG-SUA-KHI-DOI-PHIEU · VS-GIAU-O · VS-LUU-THAN-CU.
(Vòng sửa 2 bỏ BV-O-GHI-CHU: ô ghi chú neo cả `value` + `onChange`, VS-O-GHI-CHU-KHONG-GO thay.)
Kết quả `python3 viec/KHO-2c/dot_bien.py` (HEAD 3e4c38c): ĐỐI CHỨNG (bản chưa đột biến) XANH 48 đạt · 0 hỏng · TỔNG: 45/45 BẮT.

## Kiểm (sau vòng sửa 4)
- `npm test -- --day-du` ở cf84bfe (mã chạy thật y như HEAD — vòng sửa 4 chỉ đổi bài thử / đột biến / hồ sơ): `ĐẾM (không đoán):  PASS 230  ·  FAIL 0  ·  CẢNH BÁO 2`.
- `npm test -- --day-du` ở 2b92ece (HEAD, có bài thử 48 ca mới): Tổng phép kiểm 230 · ✓ Qua hết (mã thoát 0) — chạy ở 2b92ece
- `node cong_cu/thu_KHO2c.js`: 48 đạt · 0 hỏng. `python3 viec/KHO-2c/dot_bien.py`: ĐỐI CHỨNG 48/0 · 45/45 BẮT.
- client/dist: không đổi `client/src/` sau d08ec3c; `--day-du` so băm dist với src — xanh.

## Thao tác tay cho chủ quán (điện thoại, 3 bước)
1. Kho → mở một phiếu NHẬN mà nguyên liệu của nó đã được dùng bớt (đã bán / đã xuất một ít) → cuối phiếu thấy chữ "Đã dùng … — không huỷ được, chỉ sửa số được", KHÔNG có nút Huỷ.
2. Bấm Sửa trên phiếu đó → mỗi dòng có ô số, ô giá, ô hạn dùng, ô ghi chú và chữ nhỏ "· đã dùng X". Gõ số NHỎ HƠN phần đã dùng → Lưu báo "Đã dùng X … — số mới phải từ X trở lên"; gõ số lớn hơn → Lưu được, phiếu mới tự duyệt, tồn = số mới − đã dùng.
3. Đang ở ô Sửa, bấm "Thay cho phiếu cũ" (hoặc mở phiếu khác) → màn chuyển phiếu bình thường, không trắng màn.

## Soát bảo mật (`/soat-bao-mat`, subagent độc lập chỉ đọc, HEAD 2b92ece) — chép nguyên văn
Số lỗi trước lọc: 0 · sau lọc: 0 (bước 2 không tìm được lỗ hổng nào → không cần bước 3 lọc báo nhầm).
```
# Soát bảo mật KHO-2c (0bbbfc7^..2b92ece5): không thấy lỗ hổng nào đủ tin cậy

Mình chỉ đọc, không sửa file, không commit. Mình đã đọc hết bản diff mã chạy thật (bewyq3fye.txt). Mình cũng đọc thêm phần xung quanh trong `server/kho/duong.js`: dòng 40–112, 195–240, 300–420, và `duLieu.chuoiDon` ở `server/kho/duLieu.js:413-418`.

## Đã soát (file:dòng)

**1. Phân quyền các đường ghi** — đúng
- `POST /phieu/:id/sua` (`server/kho/duong.js:370`) và `POST /phieu/:id/huy` (`duong.js:362`) đều có `CHU_QUAN = checkRole('owner')` (`duong.js:47`), sau `router.use(authenticate)` (`duong.js:51`).
- Đường sửa phiếu xuất đi qua `duLieu.suaPhieu`, cũng sau cổng `CHU_QUAN`.
- Cờ `{ choSua: true }` (bỏ phép chặn huỷ khi lô đã dùng) chỉ được truyền ở mã máy chủ: `duong.js:384` và `duLieu.js suaPhieu`. Nó không đọc từ `req.body`, nên người gọi không tự bật được để huỷ phiếu có lô đã dùng qua `/huy`.

**2. Đường đọc** — không lộ dữ liệu nhạy cảm
- `GET /phieu/:id` (`NHAN_VIEN`, `duong.js:312`) giờ trả thêm `phan_da_dung` từ `loDaDung.tomTat`.
- Mỗi phần tử chỉ có `nguyen_lieu_id`, `san_pham_id`, `ten`, `don_vi`, `luong`, `luong_hien` (`loDaDung.js` hàm `moTa`). Không có giá vốn hay đơn giá.
- Toàn bộ kết quả vẫn qua `traVe`, tức `tinh.boGia` với vai không phải chủ quán / quản lý (`duong.js:205`).
- Nhân viên vốn đã xem được phiếu và tên nguyên liệu, nên không có gì mới bị lộ.

**3. Chèn lệnh SQL** — không có
- `loDaDung.phanDaDung`: danh sách `IN (...)` sinh dấu `?` theo độ dài mảng `chuoi`. `chuoi` là các id số lấy từ CSDL qua `chuoiDon`. Mọi giá trị đều truyền bằng tham số.
- `TINH_DUNG` là chuỗi cố định.
- `chuyenPhanDaDung`: tên cột chọn bằng toán tử ba ngôi giữa hai hằng (`nguyen_lieu_id` / `san_pham_id`). Giá trị chèn đều là tham số.
- `docPhieu` (`duLieu.js`) và `lichSuLo` (`loNguyenLieu.js`) chỉ thêm điều kiện hằng `COALESCE(loai,'') <> 'chuyen_lo'`.

**4. Tin số máy khách gửi lên**
- Màn sửa phiếu nhận gửi `{ gia, don_vi_gia }` (`client/src/pages/Kho/suaPhieu.js`). Máy chủ tự đổi về đ / đơn vị lưu (`nhapHang.js:51-52`, có từ KHO-THE-1 A4, PR này không đổi).
- Đây là giá nhập do chính chủ quán gõ trên đường chỉ chủ quán vào được, không phải giá bán hay tiền khách. Vì vậy không vi phạm luật "máy chủ không tin giá máy khách".
- Lượng chuyển lô (`luong` trong dòng `chuyen_lo`) máy chủ tự tính từ sổ (`phanDaDung` + `tinh.chiaPhanDaDung`), không lấy từ thân yêu cầu.
- Dòng chuyển không có cột giá, nên không vào phần tính tiền.

**5. Giao diện (XSS)**
- `XemPhieu.jsx` và `suaPhieu.js` là React thuần: hiện tên / số qua JSX, không có `dangerouslySetInnerHTML`.
- `client/dist/index.html` chỉ đổi tên tệp bản build.

**6. Sổ chỉ thêm, giao dịch**
- Sửa phiếu vẫn là huỷ phiếu cũ + phiếu mới + THÊM dòng `chuyen_lo`. Không có lệnh UPDATE / DELETE nào lên dòng sổ.
- Lỗi `DUOI_PHAN_DA_DUNG` trả `{ loi }`, nên `ghiPhieu` rollback cả giao dịch (`duong.js` `ghiPhieu`, cờ `huy: true`).

**7. Lời báo lỗi**
- Các lỗi mới (`LO_DA_BI_TRU`, `DUOI_PHAN_DA_DUNG`) chỉ chứa tên nguyên liệu / món và số lượng; không có khoá, token hay chi tiết lỗi nội bộ.

## Ngoài phạm vi soát
Bản build `client/dist/assets/*.js`, các bài thử `cong_cu/thu_KHO2b.js` / `cong_cu/thu_KHO2c.js` và hồ sơ `viec/KHO-2c/*` không được soát từng dòng; chúng là bản dịch của src, bài thử và tài liệu, thuộc loại trừ của lời nhắc.

Một điểm nhỏ, không phải lỗ hổng: vòng lặp `chuoiDon` không tự chặn chuỗi `thay_cho_id` bị vòng tròn. Nhưng `thay_cho_id` chỉ do máy chủ ghi, không ai đặt được qua API, và đây là dạng DoS nên đã loại theo lời nhắc.
```
SOÁT BẢO MẬT: ĐẠT

## Nghiệm thu — đếm đủ 6/6 (kèm ca)
1. Lô đã dùng bớt vẫn sửa số / giá / hạn / ghi chú: C1, C1b (giá theo đơn vị), C12 (thành phẩm); màn vẽ thật C21i (ô giá / hạn / ghi chú hiện), C21j (gõ được), C21o (Lưu gửi đúng thân); hàm thân C21a/b/b2/c/e/f.
2. Còn = mới − đã dùng, chặn nhỏ hơn, báo "đã dùng X": C2, C3 (bằng = ranh giới), C4 (nhỏ hơn 1 đơn vị → "300 g Gừng B"), C5 (lớn hơn), C6, C7, C8, C12c; màn C21g / C21i (chữ "đã dùng X").
3. Lô đã dùng không huỷ: C9, C9b, C9c (phiếu đã huỷ giữ PHIEU_DA_XU_LY), C12d, C23b, C24 (kiểm kê); thu_KHO2b E6, F6; màn C21h (ẩn Huỷ), C21l (kiểm kê); K5: C21m (chưa dùng → vẫn có Huỷ), C10, C11, C19, C20.
4. Cả nguyên liệu và thành phẩm: C12, C12b, C12c, C12d, C13; màn C21g (món thành phẩm " · đã dùng 3 phần").
5. Phiếu sửa tự duyệt; không tự đổi giá nhập ở màn Nguyên liệu: C1 (`da_duyet`), C14 (Q2 — KHO-THE-1 1A).
6. Giá vốn lịch sử giữ nguyên: C15.
Ca phiếu đòi: ranh giới C3 / C12c · nhỏ hơn C4 · lớn hơn C5 · huỷ bị chặn C9 · thành phẩm C12, C13 · đua sửa + xuất C16 (nhánh "sửa thắng"; nhánh "xuất thắng" CHƯA KIỂM) · đột biến 45/45.

## Báo cáo 7 mục
```
VIỆC:        KHO-2c — Sửa phiếu nhận hàng khi lô đã bị dùng bớt
ĐÃ SỬA:      server/kho/loDaDung.js (mới, 58 dòng) — phanDaDung (phần đã dùng theo cả chuỗi phiếu sửa, tính cả phiếu chờ duyệt trừ DH),
               tomTat, chuyenPhanDaDung (chặn 409 DUOI_PHAN_DA_DUNG "Đã dùng X — số mới phải từ X trở lên"; THÊM dòng 'chuyen_lo')
             server/kho/tinh.js:121 — chiaPhanDaDung (chia phần đã dùng sang lô mới, hạn gần trước)
             server/kho/duLieu.js:299-320 — huyPhieu: lô đã dùng → 409 LO_DA_BI_TRU cho MỌI phiếu có lô (Q1), chỉ phiếu còn hiệu lực,
               lời kiểm kê không chỉ sang "sửa"; suaPhieu (phiếu xuất) dùng choSua + chuyển phần đã dùng; :383 docPhieu ẩn dòng chuyển
             server/kho/duong.js:223 — xem phiếu trả phan_da_dung; :384-392 đường /sua (DH / PN / PS) dùng choSua + chuyenPhanDaDung
             server/kho/loNguyenLieu.js:76 — thẻ lô: "dùng hết lúc" bỏ dòng chuyển
             client/src/pages/Kho/suaPhieu.js (mới, 31 dòng) — thân sửa phiếu (gửi {gia, don_vi_gia} cho máy chủ đổi), chữ "đã dùng X"
             client/src/pages/Kho/XemPhieu.jsx — ô giá / hạn / ghi chú khi sửa, "đã dùng X", ẩn Huỷ khi lô đã dùng, đóng ô sửa khi đổi phiếu
             client/dist (build index-Zr2JNYmZ.js) · kiem_tra_truoc_khi_giao.js +1 dòng đăng ký thu_KHO2c
             Mã chạy thật ≈ +200 dòng (ngân sách ~500); bài thử thu_KHO2c 558 dòng.
BÀI THỬ:     cong_cu/thu_KHO2c.js trên gốc 4bdf455 → ĐỎ 37/48 (11 ca xanh trên gốc là ca K5 / ranh giới cũ, liệt kê ở bang_chung_do.txt);
             cong_cu/thu_KHO2b.js trên gốc → ĐỎ ở E6, F6 (luật 31.10 đổi hành vi — bài sửa thường, LUAT §6.8);
             sau vá → thu_KHO2c 48 đạt · 0 hỏng, thu_KHO2b 79 đạt; đột biến 45/45 BẮT (đối chứng 48/0);
             npm test -- --day-du: Tổng phép kiểm 230 · ✓ Qua hết (mã thoát 0) — chạy ở 2b92ece
ĐÃ RÀ K4:    grep "huyPhieu(" server/ → 3 chỗ gọi (duong.js:361 /huy chặn; duong.js:384 và duLieu.js:316 đường sửa choSua) — đủ;
             grep "kho_phieu_dong" server/kho → 37 câu đọc sổ: tồn / FEFO / lô cộng có dấu nên dòng chuyển đúng tự nhiên; chỗ tách riêng
               phải bỏ dòng chuyển: docPhieu (duLieu.js:383) và tru_cuoi thẻ lô (loNguyenLieu.js:76) — đã xử lý;
             đường sửa song song: /sua DH-PN-PS (duong.js) và suaPhieu PX (duLieu.js) — cả hai chuyển phần đã dùng (BV-CHUYEN-PN, BV-CHUYEN-PX);
             màn: grep "thanSua|chuDaDung|themBanDau" → chỉ suaPhieu.js + XemPhieu.jsx, không còn bản chép.
CHƯA KIỂM:   - Đua sửa + xuất cùng lúc trên Turso thật: C16 chỉ chứng nhánh "sửa thắng" trên libsql tệp; nhánh "xuất thắng" chưa dựng được tất định.
             - Chưa bấm thật trên điện thoại (màn chỉ dựng bằng React giả trong bài thử) — 3 thao tác tay ở trên.
             - luuSua dựa vào React gom các lần đổi state sau await (React 19) — C21o chạy với React giả có gom; chưa đo trên trình duyệt thật.
             - Phiếu cũ có don_vi_hien == don_vi_luu mà he_so_doi ≠ 1 (Phát hiện vòng 2) — chưa có dữ liệu thật để thử.
             - Ô "Khác" (nhap) của phiếu làm không xoá khi đổi phiếu — có từ trước, chưa sửa (Phát hiện vòng 3).
GIT:         2b92ece5 KHO-2c: báo cáo soát vòng 3 + vòng sửa 4, bảng đột biến 45/45 · 80025e2d KHO-2c: vòng sửa 4 — bằng chứng đỏ / SỐ CA chạy lại (48 ca) — mã cuối cùng: dòng HEAD ĐÃ KIỂM
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 3 · BỎ 3 — chi tiết ở ## Bài học
```

## Bài học
- **KHOÁ** — màn dò chữ JSX không phải phép (soát vòng 1–3 cùng màn C21: dò chữ có sẵn trên gốc → thân gửi → nhánh vẽ giấu vẫn xanh). Trong Phạm vi đã làm:
  thu_KHO2c dựng XemPhieu.jsx thật (esbuild + React giả) + đột biến VS-GIAU-O `{false && <>` BẮT. Ngoài Phạm vi — đề xuất: `tu_chay/cong.js` thêm phép
  "bài thử có neo chữ file .jsx thì dot_bien.py phải có ít nhất một đột biến giấu nhánh vẽ (`{false &&` / `return null`) của file đó", ca đỏ: phiếu có bài dò
  chữ .jsx mà không đột biến giấu nhánh.
- **KHOÁ** — hàm hiển thị hai nhánh (nguyên liệu / thành phẩm) chỉ có ca một nhánh (soát vòng 3 lỗi 2). Trong Phạm vi đã làm: C21g có món thành phẩm +
  VS-CHU-DA-DUNG-THANH-PHAM. Không cần phép chung.
- **NGUYÊN TẮC (K1)** — "không chạy được trong bài, để thao tác tay" là một khẳng định: kho đã có khung dựng component (thu_ANHXEM1, thu_HANCHO1) mà kế hoạch
  vẫn đẩy JSX sang thao tác tay. Đề xuất thêm vào K1 KHUON_LOI.md (ngoài Phạm vi): "Chặn: trước khi ghi 'thao tác tay' cho component, grep `esbuild` trong
  cong_cu/thu_*.js tìm khung dựng có sẵn".
- **NGUYÊN TẮC (K4)** — sửa lỗi "state cũ còn sống khi đổi id" (vòng 2: sập màn) mới chỉ đóng `sua`, còn `nhap` cùng khuôn (vòng 3 nghi ngờ). Đề xuất thêm vào
  K4: "bịt state theo id → rà MỌI useState khoá theo id trong component". Lỗ `nhap` ghi Phát hiện.
- **NGUYÊN TẮC (K5)** — phép chặn mới đặt TRƯỚC phép cũ đổi mã lỗi của đầu vào phép cũ đã bắt (vòng 1: huỷ phiếu ĐÃ huỷ trả LO_DA_BI_TRU thay vì
  PHIEU_DA_XU_LY). Đề xuất thêm vào K5: "thêm phép chặn ở đầu hàm → mỗi phép chặn đứng sau có một ca giữ nguyên mã lỗi cũ" (ví dụ C9c).
- **BỎ** — màn tự đổi giá theo đơn vị (vòng 1): đã có luật "một quy tắc — một hàm" (LUAT §2) + KHO-THE-1 A4; lỗi do không đọc nhapHang.js trước, đã sửa.
- **BỎ** — người gác chặn lệnh ghép / chạy bài có cụm bí mật chưa commit (B-PHANTICH, B-BIMAT-CHU): luật skill đã ghi, làm theo hướng dẫn, không lặp lại.
- **BỎ** — kho nông làm 4 bài cũ đỏ: skill bước 1.3 đã có `--unshallow`; chạy một lần là hết.

## Cổng `node tu_chay/cong.js chay . 0bbbfc7^ HEAD viec/KHO-2c` (HEAD 1a342074, cây sạch)
- Lần 1 (chạy một mình):
  ```
  ✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

  ✗ CỔNG ĐỎ (CHẠY) — 1 lý do
  ```
- Lần 2 (chạy một mình, không gì song song, xong 15:11:39): y hệt lần 1 — dòng ✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ: (đuôi rỗng) ·
  `✗ CỔNG ĐỎ (CHẠY) — 1 lý do`.
- Truy nguyên (K2, K8 — không nới phép): A13 chạy `--day-du` với hạn 900 s (`tu_chay/cong.js:322`, `timeout: 900000`), mà
  `kiem_tra_truoc_khi_giao.js` chỉ in kết quả ở cuối, nên khi bị cắt giờ thì đuôi rỗng. Đã đo riêng cùng lệnh trên cùng HEAD: bắt đầu 14:25:50, xong
  trước 14:42:30 (≈ 1000 s > 900 s). Kết quả `ĐẾM (không đoán):  PASS 230  ·  FAIL 0  ·  CẢNH BÁO 2` · `✓ Qua hết`, mã thoát 0 → không phép nào hỏng.
  Bài của việc này (`thu_KHO2c.js`) chạy riêng ≈ 6 s (14:25:27 → 14:25:33), nên không phải nguyên nhân chính. Bộ kiểm đã sát / vượt hạn từ trước:
  CO-LY-1 ≈ 901 s (gốc ≈ 870 s), DON-THU-2 ≈ 926 s (viec/DON-THU-2/trang_thai.md:615). Mọi phép khác của cổng (Phạm vi, A11, A12, A16, A17, A18, A19, A20…)
  không báo gì — "1 lý do" là A13.
- Phát hiện cho chủ quán (ngoài Phạm vi — `tu_chay/` là file luật, máy không đổi): cổng PR trên GitHub có thể đỏ A13 vì quá giờ. Khi đó bấm chạy lại
  check; nếu vẫn đỏ thì cần một việc riêng nâng hạn A13 hoặc chia `--day-du` (đã đề xuất ở CO-LY-1 KHOÁ 4, DON-THU-2 K-5) — chủ quán quyết.

Chat POS bàn 51 (17.12): gộp origin/main (#235 ANH-O-2, #236 KENH-1a, #237 BH-3) — chỉ xung đột client/dist, build lại. Bộ kiểm đầy đủ giao cổng cong-chay.

HEAD ĐÃ KIỂM: 8c5a6239
