# HOAN-TIEN-2b — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/HOAN-TIEN-2b` · cây sạch · `git fetch origin viec/HOAN-TIEN-2b` → HEAD `2982b03` = FETCH_HEAD `2982b03` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  2982b03 PHIEU: HOAN-TIEN-2b — màn quầy hoàn tiền (chờ duyệt kế hoạch)
  d37c83d Merge pull request #245 from pos-tuquyduong/viec/LAM-TRON-1b
  4ce2343 PHIEU: LAM-TRON-1b — chat ghi đúng tên kich_ban.js + thu_P20.js vào Phạm vi (S7)
  ```
- Có commit `PHIEU: HOAN-TIEN-2b` (2982b03).

## Đối chiếu bản chụp — lượt `tiep` (18.12)
- HEAD `f4f1af1` · FETCH_HEAD `7a133ca` (HEAD là tổ tiên) → `git pull --no-rebase --ff-only`. `git log --oneline -3`:
  ```
  7a133ca PHIEU: HOAN-TIEN-2b — chat duyệt kế hoạch (Q1 Reports.jsx vào Phạm vi, Q2 C cờ duoc_anh)
  f4f1af1 HOAN-TIEN-2b: kế hoạch (chờ duyệt) + trạng thái
  2982b03 PHIEU: HOAN-TIEN-2b — màn quầy hoàn tiền (chờ duyệt kế hoạch)
  ```

## Tiến độ
- 18.12 · Bước 2 (đọc) xong · bước 3 kế hoạch `ke_hoach.md` viết xong · agent phụ chỉ đọc soát 4 câu: 2 lỗi cao (thiếu gắn `id` đơn → nút không bao giờ hiện;
  B7/B8 xanh oan) + 4 trung bình + 1 thấp — đã sửa kế hoạch, ghi ở `ke_hoach.md` mục 9.
- Phiếu **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG. Chưa viết bài thử, chưa sửa code.
- 18.12 · Chat duyệt kế hoạch (7a133ca): Q1 Reports.jsx vào Phạm vi · Q2 cách C (cờ `duoc_anh`) · phiếu chi in trình duyệt (Q6). Bắt đầu bước 4.
- 18.12 · Bước 4: bài máy chủ `thu_HOANTIEN2.js` [H39] (commit a806498) + bài màn quầy MỚI `thu_HOANTIEN2b.js` (commit 4162156) + bài bản mẫu MỚI
  `ban_mau_pos/thu/thu_hoantien.js` — cả ba đỏ trên gốc (`bang_chung_do.txt`). Hai lần sửa bài 2b sau commit đầu (B15 `lay={hoanApi.anh}` thay hàm viết tại
  chỗ — hàm mới mỗi lần vẽ làm `useEffect` chạy lại mãi; XemAnh thêm `ten`; B17 bỏ dò điều kiện thẻ (thẻ tự ẩn, B14 khoá); B9b dò đúng `daHoan(r.hoan)`) →
  chạy lại trên bản gốc (git archive 7a133ca ở nháp): vẫn 0 đạt · 30 hỏng.
- 18.12 · Bước 5: vá máy chủ (2 chỗ) + màn quầy (3 file mới, 7 file nối) + bản mẫu. Ba bài xanh.
- 18.12 · Bài cũ `cong_cu/thu_HUYLIEN2.js` ĐỎ trên code mới (E9f "Build failed": HopDuyet nay nạp KhoanHoan → vỏ `utils/api` thiếu `hoanApi` /
  `productsApi`) → bài SỬA thường (LUAT §6.8–6.9): thêm hai tên vào vỏ + ca E9f2 (thẻ chờ hoàn tiền vẽ số TK khách, lý do một lần) — gốc 151/1 đỏ ở E9f2,
  code mới 152/0. Lần đầu E9f2 đỏ cả trên code mới: bộ vẽ của bài là vẽ NÔNG (không bung thành phần con) → bung `TheHoan` như E9g bung `HoiXacNhan` (K2).
- 18.12 · Kho nông (`--is-shallow-repository` true) làm đỏ `thu_BH2` G1 / `thu_SAOLUUDEM1` B3 / `thu_NDAPI1` A2 (thiếu commit cũ) → `git fetch --unshallow`
  (chỉ tải lịch sử) → `npm test` PASS 237 · FAIL 0 · CẢNH BÁO 2.
- 18.12 · Bước 6: `node kiem_tra_truoc_khi_giao.js --day-du` → dist khớp src; PASS 240 · FAIL 1 · CẢNH BÁO 2 — FAIL là `thu_CHONGTRUNG1` X12, chạy riêng 3 lần
  xanh 57/57 (lỗi thất thường của bài cũ, xem Phát hiện). Đột biến lần 1: 36/37 BẮT, `BV-KHOA-GUI-THUAN` LẠC (bỏ khoá → lượt bấm 2 treo, bài sập không in
  dòng tổng — lỗ K3 của B7b) → B7b chờ lượt 2 một nhịp (`Promise.race` + `setImmediate`) → chạy lại trên gốc 0/30, code mới 30/30; đột biến lần 2: 37/37 BẮT.

## Chỗ vá → đột biến (`python3 viec/HOAN-TIEN-2b/dot_bien.py` — có đối chứng: 142/0 và 34/0 xanh) · TỔNG 42 · BẮT 42 · SỐNG 0 · HỎNG 0 · LẠC 0 (sau vòng sửa 1; trước đó 37/37)
| Chỗ vá | Đột biến (tên) | Ca bắt |
|---|---|---|
| `server/viec/duLieu.js` `lamViec` nhánh hoàn trả `{ hoan }` | BV-DUYET-TRA-HOAN · VS-DUYET-HOAN-ID-YEU-CAU | H39d |
| `server/viec/duLieu.js` `duyet` chuyển `hoan` ra thân | BV-DUYET-TRAI-HOAN | H39d |
| `server/hoan/duLieu.js` `docDon` cờ `duoc_anh: duocAnh(user, h)` | BV-DUOC-ANH · VS-DUOC-ANH-LUON · VS-DUOC-ANH-CHI-VAI-TRO | H39e · H39e2 |
| `server/hoan/duong.js` truyền `req.user` | VS-DOC-DON-TEN | H39e |
| `utils/hoanTien.js` `coNutHoan` | BV-NUT-HOAN-TRAN · VS-NUT-HOAN-BO-ID | B1 |
| `utils/hoanTien.js` `taiDuHoan` gắn id đơn | BV-GAN-ID-DON | B1c |
| `pages/Orders.jsx` nạp dữ liệu hoàn khi mở chi tiết | BV-ORDERS-TAI-HOAN | B1b |
| `pages/Orders/HopHoan.jsx` `LyDoKhongHoan` | BV-LY-DO-KHONG-HOAN | B1d |
| `HopHoan.jsx` `KHONG_NOI` — không vẽ lời cho bill chưa thu / đơn huỷ (vòng sửa 1) | BV-LY-DO-CHUA-THU | B1f |
| `pages/Orders.jsx` `dongHoan` + `setDuHoan(null)` — đóng hộp tải lại, không mở trên số cũ (vòng sửa 1) | BV-DONG-TAI-LAI · BV-XOA-SO-CU | B1e |
| `utils/hoanTien.js` `docSoTien` | BV-SO-TIEN-CHAM | B2 |
| `HopHoan.jsx` nút cách theo `du.cach` máy chủ | VS-VAO-TK-LUON-HIEN | B3 |
| `utils/hoanTien.js` `thieuGi` (CK bắt số TK · không tự chặn trần · PIN chủ) | BV-CK-BAT-BUOC · VS-MAN-CHAN-TRAN · BV-PIN-CHU | B4 · B6 |
| `utils/hoanTien.js` `thanXin` (pin / người duyệt · một mã mỗi hộp) | VS-CHU-CHON-NGUOI · VS-MA-GUI-MOI-LAN | B7 |
| `utils/hoanTien.js` `motLuot` / `taoGui` khoá bấm đúp | BV-KHOA-GUI-THUAN · VS-GUI-BO-QUA-LUOT | B7b |
| `components/KhoanHoan.jsx` nút In phiếu chi / Gắn ảnh đi qua `motLuot` (vòng sửa 1) | VS-NUT-KHOAN-KHONG-KHOA | B11b |
| `HopHoan.jsx` nút gửi khoá khi đang gửi / không ai duyệt | BV-KHOA-DANG-GUI · BV-KHONG-AI-DUYET | B8 · B5b |
| `pages/Viec/HopDuyet.jsx` `TheHoan` số TK chỉ khi có | BV-TK-CHI-KHI-CO | B9 |
| `HopDuyet.jsx` giữ `r.hoan` → `NutKhoan` | BV-DUYET-NUT-KHOAN | B9b |
| `components/KhoanHoan.jsx` dòng khoản không số TK | VS-TK-DONG-KHOAN | B10 |
| `KhoanHoan.jsx` nút phiếu chi / ảnh theo `duoc_anh` | BV-NUT-PHIEU-CHI · BV-DUOC-ANH-MAN | B11 |
| `utils/hoanTien.js` `htmlPhieuChi` (IN LẠI · thoát HTML) | BV-PHIEU-IN-LAI · BV-PHIEU-THOAT | B12 · B12c |
| `utils/hoanTien.js` `inPhieuChi` hỏi máy chủ trước | VS-IN-KHONG-HOI-MAY-CHU | B12b |
| `KhoanHoan.jsx` ảnh khuôn `ANH_VIEC` | VS-ANH-KHUON-MON | B15 |
| `pages/Viec/GiaoViec.jsx` `XemAnh` nhận `lay` | BV-XEM-ANH-LAY | B15c |
| `components/SoSach.jsx` dòng Hoàn trả | BV-SO-SACH-HOAN | B13 |
| `components/BaoCaoHoan.jsx` `DongHoanTien` ẩn khi không khoản | BV-DOI-SOAT-AN-KHI-RONG | B14 |
| `components/DoiSoat.jsx` · `pages/Reports.jsx` nối | BV-DOI-SOAT-HOAN · BV-BAO-CAO-HOAN | B17 |
| `BaoCaoHoan.jsx` `TheHoanTra` số máy chủ | VS-BAO-CAO-THUAN-TU-TINH | B16 |

Mọi tên đột biến: BV-DUYET-TRA-HOAN, VS-DUYET-HOAN-ID-YEU-CAU, BV-DUYET-TRAI-HOAN, BV-DUOC-ANH, VS-DUOC-ANH-LUON, VS-DUOC-ANH-CHI-VAI-TRO,
VS-DOC-DON-TEN, BV-NUT-HOAN-TRAN, VS-NUT-HOAN-BO-ID, BV-GAN-ID-DON, BV-ORDERS-TAI-HOAN, BV-LY-DO-KHONG-HOAN, BV-SO-TIEN-CHAM, VS-VAO-TK-LUON-HIEN,
BV-CK-BAT-BUOC, VS-MAN-CHAN-TRAN, BV-PIN-CHU, VS-CHU-CHON-NGUOI, VS-MA-GUI-MOI-LAN, BV-KHOA-GUI-THUAN, BV-KHOA-DANG-GUI, BV-KHONG-AI-DUYET,
BV-LY-DO-CHUA-THU, BV-DONG-TAI-LAI, BV-XOA-SO-CU, VS-GUI-BO-QUA-LUOT, VS-NUT-KHOAN-KHONG-KHOA,
BV-TK-CHI-KHI-CO, BV-DUYET-NUT-KHOAN, VS-TK-DONG-KHOAN, BV-NUT-PHIEU-CHI, BV-DUOC-ANH-MAN, BV-PHIEU-IN-LAI, BV-PHIEU-THOAT, VS-IN-KHONG-HOI-MAY-CHU,
VS-ANH-KHUON-MON, BV-XEM-ANH-LAY, BV-SO-SACH-HOAN, BV-DOI-SOAT-AN-KHI-RONG, BV-DOI-SOAT-HOAN, BV-BAO-CAO-HOAN, VS-BAO-CAO-THUAN-TU-TINH.

## Câu hỏi
(ĐÃ TRẢ LỜI — chat duyệt kế hoạch 7a133ca: Q1 thêm Reports.jsx · Q2 cách C. Giữ lại để đối chiếu.)
Hai câu ở `ke_hoach.md` mục 8, mỗi câu có đề xuất của máy:
- **Q1** thêm `client/src/pages/Reports.jsx` vào Phạm vi — BẮT BUỘC: luật Q13 (2a) đòi màn Báo cáo / Hôm nay trừ hoàn theo ngày hoàn; không có file này NT8 không đạt.
- **Q2** ai thấy nút "Gắn ảnh biên lai" / "Xem ảnh" — đề xuất C: máy chủ thêm cờ `duoc_anh` bằng chính vị từ `duocAnh` (~2 dòng `server/hoan/duLieu.js`, chạm Cấm
  "không đổi máy chủ 2a ngoài trả `hoan`" nên phải hỏi); không cho thì hiện nút cho mọi người, máy chủ 403 thì báo lời.

## Phát hiện
- `ban_mau_pos/` nay có 408 phép (382 + 26 của việc này); CLAUDE.md §3 / §9 còn ghi 186 — số cũ, ngoài Phạm vi.
- Kế hoạch 2a (`viec/HOAN-TIEN-2/ke_hoach.md` dòng 54) hứa "người xin thấy kết quả trên máy mình (khuôn ket_qua của huỷ)": `tomTat.ket_qua`
  (`server/viec/duLieu.js` hàm `tomTat`) chỉ đọc loại `huy_hoan_ngoai_may` — yêu cầu hoàn đã duyệt / từ chối KHÔNG báo về máy người xin. Phiếu 2b không có
  mục này; người xin xem được ở chi tiết đơn (danh sách khoản đã hoàn). Không sửa trong phiếu này.
- Phiếu NT5 "đi hàng đợi in như mọi tờ" lệch Q6 đã duyệt của 2a ("in trình duyệt 80 mm"; máy chủ 2a không xếp phiếu chi vào Trạm in) → làm theo Q6, không hỏi lại.
- `GET /hoan/don/:id` không báo đơn đang có yêu cầu hoàn chờ duyệt (nhân viên điền hộp xong mới gặp 409 `DANG_CHO_DUYET`) và đơn trả hết bằng ví cho `tran` 0
  mà `khong_hoan` null (không có lời giải thích) — sửa máy chủ là Cấm của phiếu này.
- Danh sách đơn không có dấu "đã hoàn một phần" (ngoài NT).
- `client/src/pages/Orders.jsx` 966 dòng (> 500, LUAT §3) — phần mới đặt ở file riêng, Orders.jsx chỉ thêm chỗ nối.
- `cong_cu/thu_CHONGTRUNG1.js` X12 đỏ THẤT THƯỜNG (1 lần trong `--day-du`, 3 lần chạy riêng xanh): ca dò PIN `'2468'` trong `JSON.stringify` cả bảng
  `pos_chong_trung` — bảng chứa mã / băm hex ngẫu nhiên, chuỗi `2468` có thể xuất hiện tình cờ (lần đỏ: 22 dòng băm). Bài cũ, không liên quan việc này,
  không sửa. Đề xuất: dò PIN theo TỪNG trường không phải băm / mã, hoặc đổi PIN thử có chữ không thuộc hex.
- Phiên mây mở ở kho nông: `thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2 đỏ vì thiếu commit cũ (`bad revision`) — hết sau `git fetch --unshallow`.
  Đề xuất: bước 1 của `/lam-viec` (hoặc bộ kiểm) tự unshallow / báo rõ "kho nông" thay vì đỏ như lỗi mã.
- Ngân sách: ~850 dòng (mã ~390: máy chủ 9 · màn sửa ~110 · màn mới 274; bài thử ~370; bản mẫu ~90) — trên "~700" của phiếu, dưới ngưỡng dừng 1.000.

## Rà soát lần 1 (`/ra-soat`, agent độc lập — báo cáo chép nguyên văn)
```
KHÔNG ĐẠT — 1 lỗ đường tiền (mức trung bình) cần vá hoặc chủ quán chấp nhận (LUAT §6.5); các mục còn lại là lỗi nhẹ

LỖI TÌM ĐƯỢC:
1. client/src/pages/Orders.jsx:886-887 · client/src/utils/hoanTien.js:603-604 · client/src/pages/Orders/HopHoan.jsx:3,388-394 — ĐƯỜNG TIỀN.
   Khi đóng hộp (`dong={() => setMoHoan(false)}`), chi tiết đơn KHÔNG được tải lại. Mỗi lần mở hộp lại, `formMoi` sinh một `ma_gui` MỚI.
   Kịch bản: chủ quán + PIN hoàn 25.000. Máy chủ đã ghi xong nhưng phản hồi mất trên đường về (mất mạng, "socket hang up" Render↔Turso — K7 bổ sung 12–14.11).
   Hộp báo lỗi; chủ quán bấm "Thôi" rồi mở lại. Lúc này "tối đa" vẫn là số cũ, mục "Đã hoàn" chưa có khoản vừa ghi, mã lượt bấm là mã mới.
   Bấm lần nữa → máy chủ ghi khoản THỨ HAI (trần chỉ giới hạn ở phần còn lại, không chặn được).
   Riêng nhân viên thì đỡ hơn, vì khoá ux_yeu_cau_cho trả DANG_CHO_DUYET.
   Chú thích HopHoan.jsx:3 ("bấm lại sau lỗi mạng không ghi hai lần") chỉ đúng khi bấm lại TRONG cùng hộp.
   Vá gọn: khi đóng hộp sau một lượt gửi lỗi (hoặc mọi lần đóng), gọi `handleViewDetail(selectedOrder)` để tải lại "Đã hoàn" và trần.
   Kèm một ca thử + một đột biến.
   Khuôn: K7 (đường GHI tiền gặp lỗi mạng) + K1 (chú thích hứa quá).
2. viec/HOAN-TIEN-2b/bang_chung_do.txt:16 — câu "(H39a–c, H39f … ca K5 — đường duyệt loại khác, đơn không khoản, khoá đua.)" KHÔNG khớp code.
   cong_cu/thu_HOANTIEN2.js:965-1001 không có ca nào về duyệt loại khác, đơn không khoản hay khoá đua. H39f là ca "danh sách khoản không có số TK".
   Ca K5 "H39e: duyệt HUỶ vẫn trả `hoan` dạng cũ" mà ke_hoach.md:107 hứa đã bị bỏ, tên H39e đem dùng cho cờ duoc_anh, không ghi lại lý do.
   Luồng này thực tế vẫn được khoá ở bài cũ: thu_HUYLIEN2.js:815 (`d1.hoan?.tien_mat === 75000`) và E9g.
   Khuôn: K1.
3. client/src/pages/Orders/HopHoan.jsx:331-334 + Orders.jsx:283 — dòng "Không hoàn tiền được: …" hiện cho MỌI đơn có `khong_hoan`.
   Bill chưa thu sẽ hiện "Đơn còn nợ — thu nợ trước rồi mới hoàn"; đơn huỷ và đơn nạp cũng hiện dòng này.
   ke_hoach.md §9.5 duyệt là CHỈ "đơn đã thu mà tran 0". Lệch kế hoạch; lời "còn nợ" cho bill chưa thu dễ gây hiểu nhầm ở quầy.
   Khuôn: K4 (điều kiện vẽ khác vị từ trong kế hoạch). Mức: nhẹ.
4. Lỗ K3 — có phép chặn nhưng không có ca thử / đột biến nào bắt:
   - KhoanHoan.jsx:97-102: khoá bấm đúp của "In phiếu chi" (`khoa.current`). Gỡ khoá đi thì không bài nào đỏ, vì B11 chỉ vẽ tĩnh, không bấm.
   - HopDuyet.jsx:552: `duoc_anh: true` do màn tự gán.
   - Orders.jsx:273: chặn đua `xemHoan.current === r.id` khi mở liên tiếp hai đơn.
   - HopHoan.jsx:392: nhánh `boQua`.
   - B1b, B15b, B15c, B17 trong thu_HOANTIEN2b.js chỉ dò chuỗi có mặt (E13). Một "marker suông" nằm trong chú thích cũng làm các ca này xanh. Phần nối của Orders.jsx (nút, điều kiện mở hộp) chỉ được khoá bằng B1b.
   Mức: nhẹ, không đụng tiền trực tiếp.

NGHI NGỜ:
- HopDuyet.jsx:552: thanh "vừa duyệt" tự gán `duoc_anh: true`. Hôm nay luôn đúng: người duyệt chính là `h.nguoi`, nên `duocAnh` = true (server/hoan/duLieu.js:164; viec/duLieu.js lamViec truyền ai.nguoi vào thucHien).
  Nhưng đây là luật thứ hai đặt ở màn: máy chủ mà đổi `duocAnh` thì màn lệch, và không ca nào bắt.
- Đơn khách trả HẾT bằng ví: `tran` 0, `khong_hoan` null → màn không có nút, cũng không có lời giải thích.
  NT2 ("màn hiện đúng lời máy chủ") chỉ đạt một phần. Máy đã ghi ở Phát hiện; muốn sửa thì phải sửa máy chủ (phiếu Cấm).
- trang_thai.md chưa ghi kết quả `node tu_chay/cong.js chay` (LUAT §6.3), chưa có mục CHƯA KIỂM, chưa có 1–3 thao tác thử tay (LUAT §6.4 — hiện chỉ có ở ke_hoach.md §7).
  Có thể máy định làm ở bước sau soát; cần có trước khi báo xong.

NGHIỆM THU:    9/9 mục có bằng chứng · mục thiếu: không (riêng NT2 phần ví và NT6 phần "403 báo rõ" mới có bằng chứng tĩnh / một phần)
- NT1: B1, B1b, B1c, B1d (thu_HOANTIEN2b.js); đơn sàn → tran 0 do máy chủ (2a).
- NT2: B2, B3, B4, B4b, H39c. Phần ví: xem NGHI NGỜ.
- NT3: B5, B5b, B6, B7, B7b, B8.
- NT4: B9, B9b, E9f2 (thu_HUYLIEN2.js:643-652), H39d, H39d2.
- NT5: B11, B12, B12b, B12c, H39b. "Hàng đợi in" đã bỏ theo chat duyệt (Q6).
- NT6: B11 (theo duoc_anh), B15 (ANH_VIEC trần = GIOI_HAN_ANH), B15b, H39e, H39e2. "403 báo rõ" chỉ dò tĩnh B15c (LoiO) + máy chủ 2a.
- NT7: B10, H39f.
- NT8: B13, B14, B16, B17. Dạng dữ liệu thử khớp server reports.js:104 và doiSoat.js:241.
- NT9: chay_thu 408/0; thu_hoantien.js 26 phép.
- Ca số tay: đều có, trừ "nhân viên khác mở ảnh → 403 hiện lời". Nay nút bị ẩn theo duoc_anh; nhánh 403 chỉ có máy chủ (2a H8f).

ĐƠN GIẢN (định hướng chủ quán):
- HopDuyet.jsx:552: thay `duoc_anh: true` tự gán bằng việc đọc từ khoản thật (hoặc để máy chủ trả trong `hoan`, nếu chủ quán cho) → một luật một chỗ.
- Có ba bản `tien`: hoanTien.js:7, HopDuyet.jsx:476, pages/Kho/chung.js:13 → gom về một hàm trong utils.
- components/KhoanHoan.jsx:83 lấy `XemAnh` từ pages/Viec/GiaoViec (thành phần dùng lại phải đi vào trang — ngược bố trí LUAT §3) → chuyển XemAnh sang components/.
- HopHoan.jsx:386: `useRef(taoGui(hoanApi.xin)).current` gọi taoGui ở MỌI lần vẽ rồi bỏ đi → dùng `useState(() => taoGui(hoanApi.xin))[0]`.
- Orders.jsx:273 gọi GET /hoan/don mỗi lần mở chi tiết, kể cả đơn huỷ / đơn nạp (thêm một vòng Render↔Turso). Chấp nhận được vì máy chủ là trọng tài; ghi lại để đo.
- Quy tắc đối soát: đã có ở máy chủ 2a. Phiếu này chỉ vẽ ra (DongHoanTien, BangSoSach) → không thiếu.

CHƯA SOÁT ĐƯỢC:
- Hành vi thật khi bấm, vì renderToStaticMarkup không chạy useEffect / onClick: lời lỗi máy chủ trong hộp, tải lại sau khi xong, lời 403 ở XemAnh, khoá bấm đúp của NutKhoan.
- In thật khổ 80 mm trên máy quầy; chụp / thu nhỏ ảnh trên điện thoại thật.
- Không chạy được thu_HUYLIEN2.js (người gác chặn) — chỉ đọc ca E9f2 bằng Grep.
- Không chạy `--day-du` trọn bộ, không chạy `tu_chay/cong.js chay`. Riêng phần so bản dựng thì đã tự build.
- Chưa thử trên Turso / Render.

BÀI HỌC:
- KHOÁ:
  - Ca thử cho đường ghi tiền có mã lượt bấm theo HỘP: "lỗi mạng sau khi máy chủ đã ghi → đóng hộp → màn phải tải lại khoản / trần trước khi cho mở lại". Kèm đột biến bỏ phần tải lại.
  - Mọi khoá bấm đúp trên nút ghi máy chủ (in phiếu chi, ghi lần in) phải có ca gọi hàm thuần + đột biến, không chỉ vẽ tĩnh.
- NGUYÊN TẮC (KHUON_LOI.md K7):
  - Mã chống trùng "một lần mỗi hộp" chỉ chống trùng TRONG hộp. Hễ đóng hộp mà không tải lại dữ liệu đã ghi là mở cửa cho bản ghi thứ hai. Ghi rõ phạm vi của mã chống trùng trong chú thích.
- NGUYÊN TẮC (K1):
  - Bằng chứng (bang_chung_do.txt) không được mô tả ca không có trong bài.
  - Bỏ hay đổi tên một ca K5 đã hứa trong kế hoạch thì phải ghi lại, và chỉ ra chỗ bài cũ đang khoá luồng đó.
```
(Ghi chú phiên chính: số dòng người soát trích một phần là số dòng TRONG bản diff, không phải số dòng file — vd "hoanTien.js:603" = dòng 41–48 của file.)

## Vòng sửa 1 (sau rà soát lần 1)
- Lỗi 1 (đường tiền): `client/src/pages/Orders.jsx` — `dongHoan` (đóng hộp → `handleViewDetail(selectedOrder)`) dùng cho CẢ `dong` lẫn `xong`; `handleViewDetail`
  `setDuHoan(null)` trước khi tải → nút "↩ Hoàn tiền" ẩn tới khi máy chủ trả số mới (khoản vừa ghi đã trừ), hộp mới không mở trên số cũ. Chú thích đầu
  `HopHoan.jsx` sửa đúng phạm vi mã lượt bấm (TRONG hộp). Ca B1e (đỏ trên gốc) · đột biến BV-DONG-TAI-LAI, BV-XOA-SO-CU.
- Lỗi 2: `bang_chung_do.txt` — câu H39a–c/H39f sửa đúng nội dung ca; ghi lý do ca K5 "duyệt huỷ vẫn trả hoan" không viết thêm (đã khoá ở
  `cong_cu/thu_HUYLIEN2.js:815` và E9g — kiểm lại bằng Grep lượt này).
- Lỗi 3: `HopHoan.jsx` `KHONG_NOI = ['DON_CHUA_THU', 'DON_KHONG_HOAN_DUOC']` — dùng MÃ máy chủ đã xét (không tự xét "đã thu" ở màn); ca B1f · BV-LY-DO-CHUA-THU.
- Lỗi 4 (K3): khoá bấm đúp gom về MỘT hàm thuần `motLuot` (`utils/hoanTien.js`) — `taoGui` và `NutKhoan` cùng dùng; ca B7d (bấm thật hàm thuần) + B11b (nối) ·
  VS-GUI-BO-QUA-LUOT, VS-NUT-KHOAN-KHONG-KHOA. Ca dò nối (B1b, B1e, B11b, B15, B15b, B15c, B17, B9b) nay dò trên mã ĐÃ BỎ chú thích (`boChuThich`) — marker
  suông trong chú thích không làm xanh. `HopHoan` `useRef(taoGui(…)).current` → `useState(() => taoGui(…))`.
- Không làm (ghi lại): `duoc_anh: true` tự gán ở thanh "vừa duyệt" (HopDuyet) — người duyệt luôn là `h.nguoi` nên `duocAnh` máy chủ = true; để máy chủ trả cờ trong
  `hoan` là đổi máy chủ ngoài Cấm. Chặn đua `xemHoan` khi mở liên tiếp hai đơn chưa có ca (renderToStaticMarkup không chạy hiệu ứng). Ba bản `tien`
  (hoanTien.js · HopDuyet.jsx · pages/Kho/chung.js) và `XemAnh` nằm ở `pages/Viec/GiaoViec.jsx` (dùng lại từ components) — ghi Phát hiện, không dời trong phiếu này.
- Kết quả: `thu_HOANTIEN2b.js` gốc 0/34 · code mới 34/0; đột biến 42/42 BẮT; client build lại.
