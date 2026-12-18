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

## Chỗ vá → đột biến (`python3 viec/HOAN-TIEN-2b/dot_bien.py` — có đối chứng: 142/0 và 30/0 xanh) · TỔNG 37 · BẮT 37 · SỐNG 0 · HỎNG 0 · LẠC 0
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
| `utils/hoanTien.js` `docSoTien` | BV-SO-TIEN-CHAM | B2 |
| `HopHoan.jsx` nút cách theo `du.cach` máy chủ | VS-VAO-TK-LUON-HIEN | B3 |
| `utils/hoanTien.js` `thieuGi` (CK bắt số TK · không tự chặn trần · PIN chủ) | BV-CK-BAT-BUOC · VS-MAN-CHAN-TRAN · BV-PIN-CHU | B4 · B6 |
| `utils/hoanTien.js` `thanXin` (pin / người duyệt · một mã mỗi hộp) | VS-CHU-CHON-NGUOI · VS-MA-GUI-MOI-LAN | B7 |
| `utils/hoanTien.js` `taoGui` khoá bấm đúp | BV-KHOA-GUI-THUAN | B7b |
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
