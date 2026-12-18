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

## Chỗ vá → đột biến (`python3 viec/HOAN-TIEN-2b/dot_bien.py` — có đối chứng: 142/0 và 41/0 xanh) · TỔNG 63 · BẮT 63 · SỐNG 0 · HỎNG 0 · LẠC 0 (sau vòng sửa 4; vòng 3: 54/54; vòng 2: 48/48; vòng 1: 42/42; trước đó 37/37)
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
| `HopHoan.jsx` nút "Thôi" khoá khi đang gửi (vòng sửa 2) | BV-THOI-KHOA | B8b |
| `utils/hoanTien.js` `soMaTreo` — mã treo theo đơn, đánh dấu TRƯỚC khi gửi, ở sổ phiên (vòng sửa 2–3) | BV-MA-TREO-GIU · VS-TREO-SAU-KHI-GUI | B7e |
| `utils/maGhi.js` `boMaGhi` — MỘT luật bỏ / giữ mã; `api.js` `ghiTien` và `soMaTreo` cùng gọi (vòng sửa 4) | VS-MA-TREO-4XX-BO · VS-MA-TREO-5XX-BO · VS-GHITIEN-LUAT-RIENG · VS-TREO-LUAT-RIENG | B7e · B7i |
| `utils/hoanTien.js` `bamGui` — CẢ trình tự bấm gửi: treo trước → gửi → bỏ / giữ → việc của hộp; `trung` = mã mới + đọc lại + câu `cauDaGhi` (vòng sửa 4) | BV-HOP-GHI-MA-TREO · VS-HOP-TREO-SAU-GUI · BV-HOP-TRUNG-MA-MOI · BV-TRUNG-SAU-XONG · BV-TRUNG-TAI-LAI · VS-TRUNG-CHEP-CAU | B7h |
| `utils/hoanTien.js` `XEM_DA_HOAN` — lời chỉ chỗ xem đúng người xem được (vòng sửa 4) | VS-CAU-CAN-DUYET | B7g |
| `utils/hoanTien.js` `xetTraLoi` — `trung` không báo "Đã hoàn" (vòng sửa 3) | BV-TRUNG-BAO-XONG | B7g |
| `HopHoan.jsx` sổ = `khoMaGhi` · `maTreo.lay` · bấm = `bamGui` có `taiLai` (vòng sửa 2–4) | BV-HOP-LAY-MA-TREO · VS-TREO-BO-NHO · BV-HOP-TAI-LAI-NOI | B7f |
| `pages/Orders.jsx` `taiHoan` — đọc lại khoản / trần sau `trung`; hộp giữ khi trần về 0 (vòng sửa 4) | BV-ORDERS-TAI-LAI · BV-HOP-GIU-KHI-HET | B7f |
| `HopHoan.jsx` `NenHoan` — nền khoá khi đang gửi (vòng sửa 3) | BV-NEN-KHOA | B8c |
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
BV-LY-DO-CHUA-THU, BV-DONG-TAI-LAI, BV-XOA-SO-CU, VS-GUI-BO-QUA-LUOT, VS-NUT-KHOAN-KHONG-KHOA, BV-THOI-KHOA, BV-MA-TREO-GIU, VS-MA-TREO-4XX-BO,
VS-MA-TREO-5XX-BO, BV-HOP-LAY-MA-TREO, BV-HOP-GHI-MA-TREO, VS-TREO-SAU-KHI-GUI, BV-TRUNG-BAO-XONG, VS-HOP-TREO-SAU-GUI, VS-TREO-BO-NHO,
BV-HOP-TRUNG-MA-MOI, BV-NEN-KHOA, VS-GHITIEN-LUAT-RIENG, VS-TREO-LUAT-RIENG, BV-TRUNG-SAU-XONG, BV-TRUNG-TAI-LAI, VS-TRUNG-CHEP-CAU, VS-CAU-CAN-DUYET,
BV-HOP-TAI-LAI-NOI, BV-ORDERS-TAI-LAI, BV-HOP-GIU-KHI-HET,
BV-TK-CHI-KHI-CO, BV-DUYET-NUT-KHOAN, VS-TK-DONG-KHOAN, BV-NUT-PHIEU-CHI, BV-DUOC-ANH-MAN, BV-PHIEU-IN-LAI, BV-PHIEU-THOAT, VS-IN-KHONG-HOI-MAY-CHU,
VS-ANH-KHUON-MON, BV-XEM-ANH-LAY, BV-SO-SACH-HOAN, BV-DOI-SOAT-AN-KHI-RONG, BV-DOI-SOAT-HOAN, BV-BAO-CAO-HOAN, VS-BAO-CAO-THUAN-TU-TINH.

## Câu hỏi
- **Q3 (mới, sau vòng sửa 4) — ngân sách vượt trần.** Phiếu: "~700 dòng, vượt 1.000 → dừng, đề xuất chia". Đo `git diff --shortstat 2982b03^ HEAD -- server
  client/src cong_cu ban_mau_pos` (sau commit vòng 4): **1.015 dòng thêm · 49 bớt** (mã 460 · bài thử 376 · bản mẫu 179). Vượt ~15 dòng, do 4 vòng soát
  (mỗi vòng thêm ca + chỗ vá; vòng 4 +17 dòng mã, +26 dòng bài thử). Máy đã DỪNG theo luật (LUAT §6.5 vòng sửa 4 cũng dừng ở đây), không ép gọn mã cho
  lọt số. **Đề xuất của máy: giữ MỘT PR** — mọi phần đã soát chung 4 lượt, tách bây giờ phải soát lại từng nửa. Nếu chủ quán muốn chia: 2b-1 = máy chủ +
  hộp hoàn + khoản đã hoàn / phiếu chi / ảnh (NT1–7); 2b-2 = Báo cáo · Sổ sách · Đối soát (NT8) + bản mẫu (NT9).

(Q1–Q2 ĐÃ TRẢ LỜI — chat duyệt kế hoạch 7a133ca: Q1 thêm Reports.jsx · Q2 cách C. Giữ lại để đối chiếu.)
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
- Ba bản hàm `tien` (client/src/utils/hoanTien.js `tien` · pages/Viec/HopDuyet.jsx · pages/Kho/chung.js) — gom về một hàm utils khi chạm tới (soát lần 1–2).
- `XemAnh` nằm ở `pages/Viec/GiaoViec.jsx` nhưng `components/KhoanHoan.jsx` dùng lại (LUAT §3: phần dùng lại nằm ở components/) — dời khi chạm tới.
- Thanh "vừa duyệt" (HopDuyet) tự gán `duoc_anh: true`: đúng hôm nay vì người duyệt = `h.nguoi` (server/hoan/duLieu.js `duocAnh`), nhưng là luật thứ hai ở màn;
  đúng nguồn cần máy chủ trả cờ trong `hoan` của đường duyệt (đổi máy chủ — ngoài Cấm) hoặc thêm một GET /hoan/don sau duyệt. Không làm trong phiếu này.
- NT3 "`ma_gui` một lần mỗi lần mở hộp" — máy đọc theo khuôn đã duyệt `api.ghiTien` (CHONG-TRUNG-1 · HAN-CHO-1): mỗi lần mở hộp mã MỚI, TRỪ KHI lần gửi trước
  của chính đơn đó chưa rõ đã ghi chưa (mất mạng / quá hạn / 5xx) → hộp mở lại dùng LẠI mã đó (soát lần 2 lỗi 1, NẶNG — mã mới trên số cũ ghi khoản thứ hai).
  Xin chat xác nhận cách đọc này khi soát phiếu.
- `Orders.jsx` chặn kết quả tải về muộn (`xemHoan`) theo ĐƠN, không theo LƯỢT tải: một đơn tải lại hai lần có thể về đảo thứ tự. Sau vòng sửa 2 mỗi lần đóng hộp
  chỉ một lần tải và không đóng được khi đang gửi; vẫn ghi lại (soát lần 2, NGUYÊN TẮC K4).
- `handleViewDetail` (Orders.jsx, có từ trước) `res.json()` không kiểm `res.ok` — nay thêm chỗ gọi `dongHoan`; không sửa (ngoài mục tiêu).
- Ngân sách: số "~850" ghi ở đây trước đó là số CŨ (trước vòng sửa 1–3, soát lần 4 lỗi 5). Đo lại sau vòng sửa 4: 1.015 dòng thêm · 49 bớt — xem `## Câu hỏi` Q3.
- Khe hẹp (soát lần 4, cùng có ở khuôn `ghiTien`): lượt gửi còn bay → hộp bị gỡ → mở lại chi tiết đọc `GET /hoan/don` TRƯỚC lúc máy chủ ghi xong → lượt xong bỏ
  mã treo → mở hộp mã MỚI trên trần cũ. Máy chủ vẫn chặn phần vượt trần; người dùng thấy "Đã hoàn" của lượt 1. Chưa dựng được trên Turso thật; không sửa.
- Sổ phiên hỏng (`luuMaGhi` nuốt lỗi — Safari riêng tư / hết chỗ): mã treo chỉ sống trong hộp đang mở. Cùng giới hạn với `ghiTien`; chưa đo trên máy quầy.
- 409 với mã treo của một yêu cầu đã bị TỪ CHỐI: hộp báo "Lần hoàn trước của đơn này ĐÃ ghi" — đúng là đã ghi YÊU CẦU, dễ hiểu nhầm là đã chi; lời kèm chỉ
  chỗ xem (`XEM_DA_HOAN`). Giữ.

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

## Rà soát lần 2 (`/ra-soat`, agent độc lập mới — báo cáo chép nguyên văn)
```
KHÔNG ĐẠT

Tóm tắt: vòng sửa 1 đã vá đúng ba lỗi nhẹ (2, 3, 4) của lần 1. Lỗi 1 (đường tiền) mới chỉ được vá một phần. Khi máy chủ đã ghi xong rồi mới đóng hộp thì không còn lỗ: màn tải lại số mới. Nhưng vẫn còn đường đóng hộp TRONG LÚC máy chủ chưa ghi xong. Đi đường đó, màn lấy số cũ, cho mở lại hộp, và hộp mới mang mã lượt bấm mới, nên máy chủ có thể ghi khoản thứ hai. Bài thử B1e chỉ kiểm chuỗi code của bản vá có mặt, nên không bắt được lỗ này.

LỖI TÌM ĐƯỢC:
1. client/src/pages/Orders/HopHoan.jsx:59 + :89 · client/src/pages/Orders.jsx:323, :325-329, :889-891. Khuôn K4 (đường song song) + K7 (đường ghi tiền gặp lỗi mạng). NẶNG — đường tiền, cùng lớp với lỗi 1 lần 1, chưa đóng hết.
   - Nút "Thôi" KHÔNG khoá khi đang gửi (dòng 59, `onClick={dong}`, không có `disabled`). Dòng 89 đã chặn đóng hộp bằng bấm nền khi `dang`, nhưng nút "Thôi" bị bỏ sót. Khuôn có sẵn của kho thì khoá cả nút huỷ khi đang gửi: client/src/components/HopHuyDon.jsx:67 (`disabled={dang}`) và :197 (`disabled={dangGui}`).
   - Kịch bản: chủ quán + PIN bấm "Hoàn ngay". Máy chủ chậm (Render↔Turso), chủ quán bấm "Thôi" giữa chừng. `dongHoan` (Orders.jsx:323) chạy, GET /hoan/don đọc số đã ghi tới lúc đó, tức là TRƯỚC khi POST ghi xong: tran vẫn 85.000, chưa có khoản nào. Kết quả về được gắn ngay vì chặn ở Orders.jsx:328 chỉ so id đơn. Nút "↩ Hoàn tiền" hiện lại với số cũ. Nếu trả lời của POST bị mất (socket hang up / QUA_HAN) thì không có lần tải lại nào sửa số. Mở hộp mới → `formMoi` sinh `ma_gui` mới → máy chủ ghi khoản thứ hai. Trần ở server/hoan/duLieu.js:72-77 chỉ chặn phần vượt số còn lại, không chặn được.
   - Biến thể không cần bấm "Thôi" giữa chừng: POST quá 20 s (api.js:96 `MAC_DINH_MS: 20000`) thì hộp báo QUA_HAN "chưa biết đã ghi chưa" (api.js:90). Lúc đó máy chủ có thể vẫn đang trong giao dịch. Bấm "Thôi" → tải lại → vẫn có thể đọc trước lúc ghi xong → cùng hậu quả.
   - Biến thể thứ ba: "Thôi" giữa chừng rồi POST thành công. Hàm `bam` của hộp đã gỡ vẫn chạy tiếp, gọi `xong()` (HopHoan.jsx:85) với `selectedOrder` CŨ (Orders.jsx:891). Lúc đó, nếu nhân viên đang xem đơn B, chi tiết đơn tự nhảy về đơn A (handleViewDetail(A)). Hai lần tải lại cùng một đơn có thể về đảo thứ tự: chặn ở Orders.jsx:328 chỉ phân biệt ĐƠN, không phân biệt LƯỢT tải, nên số cũ có thể đè số mới.
   - Chú thích HopHoan.jsx:4-5 ("mở lại chỉ khi máy chủ trả số mới, mã mới không ghi được khoản thứ hai") vẫn hứa quá (K1). Đúng y lỗi chú thích lần 1 đã nêu.
   - Vá gọn: (a) `disabled={dang}` cho nút "Thôi" (khuôn HopHuyDon) — đóng cả biến thể 1 và 3. (b) Cho biến thể QUA_HAN: lỗi chưa rõ (QUA_HAN / MAT_KET_NOI) thì giữ `ma_gui` theo ĐƠN ở Orders.jsx và dùng lại khi mở lại hộp. Kho đã có khuôn này ở api.js:273-284 `ghiTien` (giữ mã khi `chuaRo`). Cách (b) đổi chữ NT3 "ma_gui một lần mỗi lần mở hộp", nên cần chat xác nhận. (c) Kèm ca thử bấm thật hàm thuần + đột biến "bỏ khoá Thôi".
2. cong_cu/thu_HOANTIEN2b.js:90-92 (B1e). Khuôn K3 (bài thử báo xanh oan). NHẸ (canh đường tiền).
   - B1e chỉ dò CHUỖI code của bản vá: kiểm bản vá có mặt, trái E13. Nó không dựng lại mối nguy "mở hộp trên số cũ với mã mới".
   - Hai đột biến BV-DONG-TAI-LAI và BV-XOA-SO-CU chỉ xoá đúng chuỗi đó nên tất nhiên bị bắt. Mình đã chạy lại: 4/4 BẮT.
   - B8 (:168-169) chỉ kiểm nút gửi, không kiểm nút "Thôi". Vì vậy lỗi 1 ở trên SỐNG qua toàn bộ 42 đột biến.
3. client/src/pages/Viec/HopDuyet.jsx:192 `setVuaHoan({ ...h, duoc_anh: true, co_anh: false })`. Khuôn K4 / LUAT §2 (một luật hai chỗ). NHẸ.
   - Luật quyền ảnh vẫn được chép ở màn. Hôm nay đúng vì người duyệt = `h.nguoi`: server/hoan/duLieu.js:164, viec/duLieu.js:191.
   - Cách đúng nguồn mà không đổi máy chủ: sau khi duyệt, gọi `hoanApi.docDon(y.doi_tuong_id)` (doi_tuong_id = id đơn) rồi lấy khoản theo `hoan.id` để có `duoc_anh` thật.
4. viec/HOAN-TIEN-2b/trang_thai.md:195. Khuôn K1. NHẸ.
   - Câu ghi "ghi Phát hiện" ba bản `tien` (hoanTien.js:7, HopDuyet.jsx:28, pages/Kho/chung.js:13) và `XemAnh` nằm trong pages/Viec/GiaoViec.jsx.
   - Mục `## Phát hiện` (dòng 87-103) KHÔNG có hai dòng này. Chúng chỉ nằm trong bản chép nguyên văn của lần soát 1.
5. viec/HOAN-TIEN-2b/trang_thai.md. LUAT §6.3-6.4. NHẸ.
   - Vẫn chưa có kết quả `node tu_chay/cong.js chay`, mục CHƯA KIỂM, và 1-3 thao tác thử tay. Thử tay hiện chỉ có ở ke_hoach.md:7.
   - Cần có trước khi báo xong.

Các lỗi lần 1 — đã kiểm bản vá:
- Lỗi 2: bang_chung_do.txt:16-20 đã sửa đúng. Mình kiểm lại bằng Grep: thu_HUYLIEN2.js:815 (`d1.hoan?.tien_mat === 75000`) và :641 (E9g) đều có.
- Lỗi 3: HopHoan.jsx:15-20 `KHONG_NOI` theo mã máy chủ, có ca B1f. Đột biến BV-LY-DO-CHUA-THU: BẮT (mình chạy).
- Lỗi 4: khoá chung `motLuot` ở hoanTien.js:41-48; NutKhoan dùng nó (KhoanHoan.jsx:97-101). B7d gọi thật hàm thuần. Đột biến VS-NUT-KHOAN-KHONG-KHOA: BẮT (mình chạy). `useState(() => taoGui(...))` ở HopHoan.jsx:73 — đã sửa đúng.
- Lỗi 1: xem LỖI 1 ở trên (vá một phần).

Các mục soát:
- K3: bài 2b chạy trên gốc (/tmp/claude-0/s/268565415105/scratchpad/goc) ra 0 đạt · 34 hỏng; trên HEAD ra 34 · 0 (mình chạy cả hai). thu_HOANTIEN2.js ra 142 · 0, H39a-f xanh. Việc dò chuỗi (B1b, B1e, B9b, B11b, B15, B15b, B15c, B17) nay chạy trên mã đã bỏ chú thích (`boChuThich`, dòng 20), nên marker suông nằm trong chú thích không làm xanh được. Còn lại: các ca nối vẫn là kiểm bản vá có mặt, không kiểm mối nguy vắng mặt (LỖI 2).
- K4: grep "đóng hộp khi đang gửi" trong các file mới / sửa:
  - HopHoan: 2 chỗ (nền :89 đã khoá; nút Thôi :59 CHƯA khoá).
  - NutKhoan: đã khoá bằng motLuot.
  - Thanh vừa duyệt: nút "Xong" HopDuyet.jsx:~134 chỉ ẩn thanh, không ghi gì — không sao.
- K5:
  - Vai trò: chỉ có owner / manager / staff (database.js:77; checkRole ở hoan/duong.js:22), nên GET /hoan/don không chặn oan ai.
  - Ngân hàng bắt buộc khớp máy chủ: hoan/tinh.js:28.
  - Màn không chặn trần (B4 · VS-MAN-CHAN-TRAN).
  - Chi tiết đơn vẫn mở khi GET hoàn lỗi (Orders.jsx:328-329 chỉ hiện thông báo lỗi).
  - XemAnh mặc định `viecApi.anhGiao` (GiaoViec.jsx dòng export XemAnh).
  - Không thấy chặn oan.
- Đường tiền: máy chủ tự tra đơn, trần và cách (hoan/duLieu.js:67-99, 106-142). `so_tien` khách gõ chỉ là số xin, bị kiểm ≤ trần. Màn không tính trần hay doanh thu: BaoCaoHoan.jsx dùng `report.doanh_thu_thuan`, `hoan_tra.tong` của reports.js:104-105. Quy tắc đối soát đã có ở máy chủ 2a: doiSoat.js:155, :186, :241; màn vẽ bằng DongHoanTien.
- P1: build lại client vào thư mục nháp ra `index-DFs1D6uq.js` và `index-BiKnV3fR.css`, trùng tên băm trong client/dist/index.html. Commit dist ed008931 nằm sau commit src cuối (652e59c2). Đạt.
- Cấm / Phạm vi:
  - Máy chủ chỉ đổi 3 chỗ: viec/duLieu.js:191 và :285 trả `hoan`; hoan/duLieu.js:53-60 thêm cờ `duoc_anh`; hoan/duong.js:40 truyền req.user. Cả ba nằm trong ngoại lệ được duyệt.
  - Mọi file đổi đều trong Phạm vi. Không đụng /api/kh.

NGHI NGỜ:
- Mức của LỖI 1 phụ thuộc cách Turso cô lập giao dịch: một lần đọc ngoài giao dịch có thấy lần ghi chưa xong hay không. Mình chưa đo được trên Turso thật. Trên SQLite / libsql thường thì không thấy (đọc số cũ), tức là có lỗ.
- Đơn trả hết bằng ví: `tran` 0 và `khong_hoan` null, nên màn không có nút cũng không có lời giải thích. Máy đã ghi ở Phát hiện; muốn sửa phải sửa máy chủ (Cấm).
- Mỗi lần đóng hộp (kể cả bấm "Thôi" khi chưa gửi gì) đều tải lại trọn chi tiết đơn: 3 GET, Orders.jsx:325-340. Đúng ke_hoach §9.6, nhưng tốn thêm vòng gọi Render. Gọn hơn: chỉ tải lại khi đã có ít nhất một lượt gửi.
- `handleViewDetail` (Orders.jsx:332-336) có từ trước, vẫn `res.json()` mà không kiểm `res.ok`. Nay có thêm chỗ gọi mới là `dongHoan` (không phải lỗi của phiếu này).

NGHIỆM THU:    9/9 mục có bằng chứng · mục thiếu: không. Riêng NT3 "khoá khi đang gửi": nút gửi có khoá (B8, B7b, B7d), nút Thôi thì không (LỖI 1).
- NT1: B1, B1b, B1c, B1d, B1e, B1f; đơn sàn → máy chủ trả tran 0.
- NT2: B2, B3, B4, B4b, B7c, H39c.
- NT3: B5, B5b, B6, B7, B7b, B7d, B8.
- NT4: B9, B9b, E9f2 (thu_HUYLIEN2.js:643-650), H39d, H39d2.
- NT5: B11, B11b, B12, B12b, B12c, H39b (in trình duyệt theo Q6).
- NT6: B11, B15, B15b, B15c, H39e, H39e2. Lời 403 chỉ có kiểm tĩnh.
- NT7: B10, H39f.
- NT8: B13, B14, B16, B17. Dạng dữ liệu khớp reports.js:94-105 và doiSoat.js:241. /reports/sales và /reports/staff không có màn nào gọi, nên không cần vẽ.
- NT9: `bash ban_mau_pos/chay_thu.sh` → 408 đạt · 0 hỏng (mình chạy).

CHƯA SOÁT ĐƯỢC:
- Hành vi bấm thật (useEffect / onClick): đóng hộp giữa lúc gửi, lời 403 ở XemAnh, in 80 mm, chụp ảnh trên điện thoại.
- Turso / Render thật: kiểm chứng đường đua của LỖI 1.
- Không chạy được thu_HUYLIEN2.js (người gác chặn) — chỉ đọc bằng Grep.
- Chỉ chạy 4/42 đột biến (BV-DONG-TAI-LAI, BV-XOA-SO-CU, VS-NUT-KHOAN-KHONG-KHOA, BV-LY-DO-CHUA-THU: 4 BẮT, đối chứng xanh 34/0). 38 đột biến còn lại tin theo trang_thai.
- Không chạy `--day-du` trọn bộ, không chạy `tu_chay/cong.js chay`.

BÀI HỌC:
- KHOÁ:
  - Hộp ghi tiền thì MỌI nút đóng (nền, Thôi, Esc) phải khoá khi đang gửi. Cần một ca thử + một đột biến cho từng nút đóng, không chỉ nút gửi.
  - Có thể thêm phép kiểm tĩnh: trong hộp có `disabled={dang…}` ở nút gửi thì nút có `onClick={dong}` cũng phải có `disabled`.
- NGUYÊN TẮC (K7, bổ sung bài học lần 1): "tải lại sau khi đóng hộp" chỉ an toàn khi máy chủ đã TRẢ LỜI xong.
  - Đóng giữa lúc gửi, hoặc sau QUA_HAN, thì lần đọc lại có thể chạy trước khi ghi xong.
  - Mã chống trùng phải sống qua lần mở lại hộp chừng nào kết quả còn chưa rõ — khuôn `api.ghiTien` `chuaRo`.
- NGUYÊN TẮC (K4): chặn kết quả về muộn phải theo LƯỢT tải, không chỉ theo đối tượng — một đơn tải lại hai lần thì hai kết quả có thể về đảo thứ tự.
- NGUYÊN TẮC (K1): câu "đã ghi Phát hiện" phải thấy được trong mục `## Phát hiện`, không chỉ trong bản chép báo cáo soát.
```

## Vòng sửa 2 (sau rà soát lần 2)
- Lỗi 1 (NẶNG, đường tiền): `HopHoan.jsx` nút "Thôi" `disabled={dang}` (khuôn HopHuyDon) — không đóng hộp giữa lúc máy chủ đang ghi (nền đã khoá) → hết biến thể 1 và 3;
  `utils/hoanTien.js` `soMaTreo` / `maTreo` (khuôn `api.ghiTien`): lần gửi chưa rõ (mất mạng / quá hạn / 5xx) GIỮ mã theo ĐƠN, hộp mở lại dùng LẠI mã — máy chủ
  đã ghi thì trả kết quả cũ (`trung`), khác thân thì 409 KHOA_GUI_DA_DUNG → hộp báo "Lần hoàn trước của đơn này ĐÃ ghi" và đóng (tải lại) → hết biến thể QUA_HAN.
  Bỏ mã khi thành công / 409 / 4xx của lần gửi ĐẦU. Chú thích đầu HopHoan.jsx viết lại đúng phạm vi. Ca B8b (vẽ thật: Thôi khoá khi đang gửi), B7e (bấm thật hàm thuần
  qua 9 bước), B7f (nối); đột biến BV-THOI-KHOA, BV-MA-TREO-GIU, VS-MA-TREO-4XX-BO, VS-MA-TREO-5XX-BO, BV-HOP-LAY-MA-TREO, BV-HOP-GHI-MA-TREO — 6/6 BẮT.
- Lỗi 2 (B1e chỉ dò chuỗi): đường nguy hiểm nay khoá bằng ca HÀNH VI B7e (mã treo) + B8b (vẽ thật); B1e giữ làm ca nối.
- Lỗi 3 (`duoc_anh: true` ở màn), lỗi 4 (Phát hiện thiếu dòng): đã ghi đủ vào `## Phát hiện` (không đổi máy chủ — Cấm).
- Lỗi 5: cổng / CHƯA KIỂM / thao tác thử tay ghi ở báo cáo cuối (bước 10–11).
- Kết quả: `thu_HOANTIEN2b.js` gốc 0/37 · code mới 37/0; đột biến 48/48 BẮT (đối chứng 142/0 · 37/0); client build lại.

## Rà soát lần 3 (`/ra-soat`, agent độc lập mới — báo cáo chép nguyên văn)
```
KHÔNG ĐẠT

Tóm tắt: vòng sửa 2 đã đóng đúng ba biến thể của lỗi NẶNG lần 2. Nút "Thôi" nay khoá khi đang gửi (HopHoan.jsx:60). Đóng hộp sau quá hạn thì mở lại dùng lại mã cũ (hoanTien.js:55-65). Nút "Thôi" không bấm được giữa chừng nên `xong()` không còn chạy với đơn cũ.

Nhưng vá sinh ra 1 lỗi tiền mới và còn 1 đường song song. Cả hai mình dựng lại được trên code thật:
- Mã treo còn giữ lại sau khi chủ quán đã thấy khoản trong "Đã hoàn". Lần hoàn hợp lệ thứ hai, nếu gõ giống hệt lần đầu, máy chủ trả `trung` nên không ghi gì. Vậy mà hộp vẫn báo xanh "Đã hoàn 25.000đ". Hậu quả: chi tiền mà không có khoản ghi.
- Mã treo chỉ được ghi SAU khi máy chủ trả lời, và chỉ nằm trong bộ nhớ. Nếu hộp bị gỡ giữa lúc đang gửi (bấm chuông, điều hướng, F5) rồi mở lại, hộp mới mang mã mới → khoản thứ hai.

LỖI TÌM ĐƯỢC:
1. client/src/pages/Orders/HopHoan.jsx:85-88 — hộp KHÔNG xét `r.kq.trung`. Nhánh `if (h) baoXong('Đã hoàn …')` chạy cả khi máy chủ trả kết quả CŨ (`{...ket_qua, trung: true}` — server/utils/chongTrung.js:27-31; với chủ quán là daGhi ở server/hoan/duong.js:58-60, thân đã lưu gồm `hoan` — duong.js:67). Hộp báo xanh rồi đóng. Như vậy là trái luật chủ quán CHONG-TRUNG-1 Câu 4 (B) (client/src/utils/api.js:381-385, viec/CHONG-TRUNG-1/ke_hoach.md:189-205): khi `trung` thì hiện câu VÀNG "Lệnh này ĐÃ ghi từ lần bấm trước — không ghi thêm" và để hộp mở. Đường song song đã làm đúng: ViKhach.jsx:54, Orders.jsx:276 (đền bù), GiftCardKhach.jsx:86.
   Vì sao lỗi này do vòng sửa 2 mở ra: trước vá, mã chỉ sống trong MỘT hộp. Nay mã treo sống qua lần mở lại (hoanTien.js:58, :65) và chỉ bị bỏ khi có kết quả rõ (hoanTien.js:60).
   Kịch bản thật: 10:00 chủ + PIN hoàn 25.000 TM → quá hạn (máy chủ đã ghi). Chủ đóng hộp, thấy khoản trong "Đã hoàn" và yên tâm, nhưng mã M1 vẫn treo. 10:30 khách trả thêm một ly. Chủ mở hộp (dùng lại M1), gõ 25.000 · "Khách trả ly" · tiền mặt. Máy chủ trả `trung`, không ghi gì; màn báo "Đã hoàn 25.000đ tiền mặt · bấm In phiếu chi". Chủ đưa 25.000 → két lệch 25.000, khoản không có. Với chuyển khoản cũng vậy: người quầy chuyển tiền mà không có khoản.
   Khuôn: K4 (đường song song ViKhach/đền bù) + K6 (luật có sẵn). NẶNG (tiền).
   Vá gọn: `if (r.kq.trung)` → câu vàng (khuôn cauDaGhi), hộp vẫn mở, đặt `ma_gui` MỚI cho form để bấm lần nữa là lệnh mới. Kèm ca + đột biến "bỏ nhánh trung".
2. client/src/utils/hoanTien.js:55-65 + HopHoan.jsx:79-81 — mã treo chỉ ghi SAU `await gui(...)` và chỉ nằm trong `Map` của module. Khuôn được dẫn là api.ghiTien thì ghi `dat({ ma, chuaRo: true })` TRƯỚC khi gửi ("đang gửi = chưa rõ (tab đóng / F5 giữa chừng)" — api.js:278) và lưu sessionStorage (api.js:147-152). Bản chép bỏ cả hai thuộc tính đó.
   Kịch bản: chủ bấm "Hoàn ngay", máy chủ chậm. Hộp bị gỡ mà không qua nút đóng:
   - Bấm chuông: trên điện thoại chuông nổi z-index 9990 (index.css:947), cao hơn nền hộp z 1100 (HopHoan.jsx:91); bấm một dòng thông báo là điều hướng (ThongBao.jsx:146).
   - Cử chỉ "back".
   - F5 / kéo tải lại.
   Quay lại 📦 Đơn và mở đơn: GET đọc TRƯỚC khi ghi xong (tran cũ, chưa có khoản), nên nút hiện. Mở hộp → `maTreo.lay` không có gì → mã MỚI → máy chủ ghi khoản THỨ HAI. Trần chỉ chặn phần vượt (server/hoan/duLieu.js:77).
   Mình dựng lại bằng hàm thật (/tmp/claude-0/s/268565415105/scratchpad/kich_ban_treo.mjs). Kết quả: "lượt 1 mã M1 · hộp mở lại khi lượt 1 còn bay M2 (MÃ MỚI …)" và "sau QUA_HAN, cùng trang: M1 · sau F5 (sổ mới): M3".
   Khuôn: K4 (đóng nút đóng nhưng quên đường GỠ hộp; chép khuôn ghiTien thiếu thuộc tính) + K7. NẶNG (tiền) — cùng lớp lỗi lần 2, khe hẹp hơn.
   Vá gọn: đánh dấu treo TRƯỚC khi gửi (xét "lần đầu" theo trạng thái trước lần gửi, như `cu?.chuaRo` của ghiTien). Lưu theo đơn vào sessionStorage — dùng lại docMaGhi/luuMaGhi của api.js, khoá kiểu `hoan:<orderId>`; một luật, một chỗ.
3. HopHoan.jsx:92 `onClick={dang ? undefined : dong}` (khoá nền khi đang gửi) không có ca thử, không có đột biến. Mình cài đột biến `onClick={dong}` vào bản sao nháp (/tmp/claude-0/s/268565415105/scratchpad/sv3). Đối chứng 37/0, có đột biến vẫn 37/0 → SỐNG. B8b chỉ vẽ KhungHoan (nút Thôi); thành phần HopHoan mặc định không được vẽ trong bài nào. Đây đúng là bài học KHOÁ của lần 2 ("mỗi nút đóng một ca + một đột biến"). K3 — NHẸ (canh đường tiền).
4. Các đột biến BV-HOP-LAY-MA-TREO / BV-HOP-GHI-MA-TREO (dot_bien.py:65-66) chỉ bị bắt bằng regex B7f (thu_HOANTIEN2b.js:192-194), tức là kiểm bản vá có mặt (E13). Không ca nào dựng hành vi "gỡ hộp khi lượt 1 còn bay". Vì vậy lỗi 2 sống qua cả 48 đột biến. K3 — NHẸ.
5. Chú thích hứa quá (K1 — NHẸ):
   - hoanTien.js:51 ghi "khuôn api.ghiTien" nhưng thiếu đánh dấu trước khi gửi và thiếu lưu qua F5.
   - HopHoan.jsx:4-6 ghi "máy chủ đã ghi thì trả kết quả cũ, không ghi khoản thứ hai" — sai với lỗi 1 và 2.
   - hoanTien.js:19 "Một hộp = MỘT mã lượt bấm" và api.js:738 "thân mang ma_gui của HỘP" đã cũ sau vòng sửa 2.
   - thu_HOANTIEN2b.js:5 "mã lượt bấm một lần mỗi hộp" cũng cũ.
6. HopHoan.jsx:83 — khi 409 KHOA_GUI_DA_DUNG, hộp báo "Lần hoàn trước của đơn này ĐÃ ghi — Xem lại mục 'Đã hoàn'". Với NHÂN VIÊN, lần trước tạo YÊU CẦU chờ duyệt, mà yêu cầu này không hiện ở "Đã hoàn" (docDon chỉ đọc pos_hoan_tien — server/hoan/duLieu.js:57). Nhân viên xem lại thấy trống, dễ hiểu nhầm. K1 — NHẸ.
7. Thiếu ở trang_thai.md (LUAT §6.3-6.4, đã nêu ở lần 2): kết quả `node tu_chay/cong.js chay`, mục CHƯA KIỂM, 1–3 thao tác thử tay. Máy hẹn ghi ở bước 10–11 — NHẸ, thủ tục.

NGHI NGỜ:
- Lỗi 2 cần GET /hoan/don đọc trước lúc giao dịch ghi commit. Mình chưa đo được trên Turso thật (libsql/SQLite thường thì đọc số cũ). Khe thời gian bằng phần máy chủ còn chạy, và dài đúng lúc Render↔Turso chậm — cũng là lúc người ta sốt ruột bấm chuông hay F5.
- Sau quá hạn mà máy chủ đã ghi: lần hoàn hợp lệ kế tiếp (thân KHÁC) bị bật 409 một lần, hộp đóng và mất chữ đã gõ, mở lại mới được. Không chặn hẳn, chỉ phiền (K5 nhẹ). Sửa lỗi 1 theo Câu 4 (B) cũng nên xét luôn chỗ này.
- maTreo (Map của module) sống qua lần đổi người đăng nhập cùng tab. Mã của người A dùng cho hộp người B, máy chủ trả `trung` "khác người cũng vậy" (chongTrung.js:6). Hiếm, cùng gốc với lỗi 1.

NGHIỆM THU: 9/9 mục có bằng chứng · mục thiếu: không. Riêng NT3: "khoá khi đang gửi" thiếu ca cho nền (lỗi 3); "ma_gui một lần mỗi lần mở hộp" máy đã đọc khác (mã treo qua lần mở lại), đang chờ chat xác nhận (Phát hiện).
- NT1: B1, B1b, B1c, B1d, B1e, B1f.
- NT2: B2, B3, B4, B4b, B7c, H39c. Phần ví do máy chủ quyết, đã ghi Phát hiện.
- NT3: B5, B5b, B6, B7, B7b, B7d, B7e, B7f, B8, B8b.
- NT4: B9, B9b, E9f2 (chỉ đọc bằng Grep), H39d, H39d2.
- NT5: B11, B11b, B12, B12b, B12c, H39b (in trình duyệt theo Q6).
- NT6: B11, B15, B15b, B15c, H39e, H39e2. Lời 403 chỉ kiểm tĩnh.
- NT7: B10, H39f.
- NT8: B13, B14, B16, B17. Trường khớp server/routes/reports.js:104-105, utils/doiSoat.js:287.
- NT9: `bash ban_mau_pos/chay_thu.sh` → 408 đạt · 0 hỏng (mình chạy).

Các mục soát (file:dòng đã đọc lượt này):
1. K3: `node cong_cu/thu_HOANTIEN2b.js` cho HEAD 37/0, gốc 0/37 (mình chạy cả hai; bài ở goc trùng byte với HEAD — cmp). `thu_HOANTIEN2.js` 142/0. Dò nối chạy trên mã đã bỏ chú thích (thu_HOANTIEN2b.js:20), nên marker trong chú thích không làm xanh. Lỗ còn lại: lỗi 3 và 4.
2. K4: grep `maTreo` → 1 chỗ dùng (HopHoan.jsx:71, :81), chưa xử lý đường gỡ hộp (lỗi 2). grep `.trung` ở client/src → 4 màn mang mã lượt bấm xử lý `trung`, riêng HopHoan không (lỗi 1). Nút đóng của hộp có 2 cái: Thôi (:60) có ca, nền (:92) không có ca (lỗi 3).
3. K5:
   - "Thôi" khoá tối đa 20 s (api.js:96 HAN_QUAY.MAC_DINH_MS), sau đó motLuot `finally` mở lại (hoanTien.js:46) → không kẹt.
   - Mã treo không kẹt: 4xx của lần gửi lại giữ mã, nhưng thành công / 409 thì bỏ (hoanTien.js:60).
   - Có chặn oan nhẹ (NGHI NGỜ 2) và nuốt lần hoàn hợp lệ (lỗi 1).
   - Vai trò, GET /hoan/don, XemAnh mặc định: không chặn oan.
4. K1: xem lỗi 5, 6.
5. Đường tiền:
   - Máy chủ tự tra đơn, trần, cách, người duyệt (server/hoan/duLieu.js:67-100, 106-142). `so_tien` chỉ là số xin và bị kiểm ≤ trần.
   - Màn không tính trần, không tính doanh thu (BaoCaoHoan.jsx:15-16 dùng số máy chủ).
   - Lỗ tiền nằm ở mã lượt bấm: lỗi 1 và 2.
   - Quy tắc đối soát: có ở máy chủ 2a (doiSoat.js:151-179); màn vẽ DongHoanTien.
6. P1: mình build vào thư mục nháp ra `index-CojxXt1_.js` / `index-BiKnV3fR.css`, trùng client/dist. Commit dist e6021b75 nằm sau commit src cuối 95038420; sau đó không commit nào đụng client/src. Cây vẫn sạch. ĐẠT.
7. Nghiệm thu: như trên.
8. Đơn giản:
   - Mã treo là cơ chế THỨ HAI song song với ghiTien (api.js:144-152, 273-286), lại thiếu hai thuộc tính. Gọn hơn: dùng lại docMaGhi/luuMaGhi của api.js với khoá theo đơn và đánh dấu trước khi gửi — một luật, một chỗ (LUAT §2).
   - Báo `trung` nên dùng lại cauDaGhi / khuôn câu vàng.
   - Phạm vi / Cấm: mọi file đổi đều trong Phạm vi. Máy chủ chỉ đổi đúng 2 ngoại lệ được duyệt: viec/duLieu.js:191, :285; hoan/duLieu.js:60; hoan/duong.js:40.

CHƯA SOÁT ĐƯỢC:
- Hành vi bấm thật trong trình duyệt (useEffect / onClick / điều hướng giữa lúc gửi). Lỗi 2 dựng bằng hàm thuần thật + đọc code, chưa chạy trên trình duyệt.
- Turso / Render thật: GET có đọc trước commit hay không.
- thu_HUYLIEN2.js: người gác chặn tên file → chỉ đọc bằng Grep.
- Chỉ chạy 1 đột biến của mình (nền không khoá → SỐNG). 48 đột biến của máy chưa chạy lại; tin theo trang_thai.md.
- Không chạy `--day-du`, không chạy `tu_chay/cong.js chay` (máy đang chạy ở nền).

BÀI HỌC:
- KHOÁ:
  - Ca hành vi "lượt 1 còn bay → hộp bị gỡ → mở lại cùng đơn → PHẢI cùng mã", và "F5 (sổ mới) → PHẢI cùng mã". Đột biến: dời bước ghi mã treo xuống sau `await`.
  - Ca "máy chủ trả `trung` → KHÔNG báo 'Đã hoàn', hiện câu vàng, hộp mở, lần bấm sau mang mã mới". Đột biến: bỏ nhánh trung.
  - Phép tĩnh cho bộ kiểm: file nào gửi `ma_gui` mà không đọc `.trung` → đỏ.
  - Ca + đột biến cho khoá nền (HopHoan.jsx:92).
- NGUYÊN TẮC (K4, thêm vào KHUON_LOI.md): "Chép khuôn có sẵn" phải liệt kê ĐỦ thuộc tính của khuôn gốc (đánh dấu trước khi gửi · sống qua F5 · cách báo `trung`) rồi đối chiếu từng cái. Hộp ghi tiền có thể bị GỠ mà không qua nút đóng (điều hướng, chuông nổi trên nền, F5), nên khoá nút đóng chưa đủ.
- NGUYÊN TẮC (K5/K6): mở rộng phạm vi sống của mã chống trùng (qua lần mở lại hộp) thì phải rà luôn luật báo `trung` (Câu 4 B). Mã càng sống lâu thì càng dễ nuốt một lệnh hợp lệ có thân giống hệt.
```

## Vòng sửa 3 (sau rà soát lần 3 — vòng sửa CUỐI theo `so_vong_sua_toi_da` = 3)
- Lỗi 1 (NẶNG — máy chủ trả `trung` mà hộp báo "Đã hoàn"): `utils/hoanTien.js` `xetTraLoi` + `CAU_TRUNG`; `HopHoan.jsx` nhánh `trung` → câu VÀNG trong hộp (khuôn
  CHONG-TRUNG-1 Câu 4 B, như ViKhach / đền bù), KHÔNG `baoXong`, KHÔNG `xong()`, hộp mở, `ma_gui` MỚI cho lần bấm sau. Ca B7g (gọi thật + vẽ thật câu vàng),
  B7f (nối) · BV-TRUNG-BAO-XONG, BV-HOP-TRUNG-MA-MOI.
- Lỗi 2 (NẶNG — mã treo ghi SAU khi gửi, chỉ trong bộ nhớ): `soMaTreo(kho)` — `truoc` ĐÁNH DẤU treo TRƯỚC khi gửi (xét "lần đầu" theo trạng thái trước lượt,
  như `cu?.chuaRo` của ghiTien), `sau` bỏ / giữ; sổ = CHÍNH sổ phiên của ghiTien (`api.js` `khoMaGhi` = docMaGhi / luuMaGhi, khoá `hoan:<id đơn>`) → còn sau F5 /
  hộp bị gỡ giữa chừng (chuông, điều hướng). Ca B7e viết lại: hộp gỡ khi lượt 1 còn bay → CÙNG mã; F5 (sổ mới, cùng sổ phiên) → CÙNG mã; mã ghiTien khác trong
  sổ giữ nguyên · VS-TREO-SAU-KHI-GUI, VS-HOP-TREO-SAU-GUI, VS-TREO-BO-NHO.
- Lỗi 3 (nền không có ca): nền tách thành `NenHoan` (onClick trống khi đang gửi) — ca B8c gọi thật · BV-NEN-KHOA.
- Lỗi 4 (B7f chỉ dò chuỗi): đường nguy hiểm nay khoá bằng ca HÀNH VI B7e (hộp gỡ / F5) + B7g; B7f giữ làm ca nối.
- Lỗi 5 (chú thích hứa quá): viết lại chú thích `formMoi`, `soMaTreo`, đầu `HopHoan.jsx`, `hoanApi` (api.js), đầu bài thử 2b.
- Lỗi 6 (409 với nhân viên): lời 409 và câu vàng nhắc thêm "yêu cầu chờ duyệt ở Việc › Cần duyệt".
- NGHI NGỜ 2 (409 sau quá hạn đóng hộp, mất chữ đã gõ) — giữ: 409 nghĩa là lần trước ĐÃ ghi, đóng hộp để tải lại số mới là chủ ý (an toàn hơn để hộp mở trên số cũ).
  NGHI NGỜ 3 (đổi người đăng nhập cùng tab dùng mã treo của người trước): cùng luật sổ phiên của ghiTien (CHONG-TRUNG-1 Câu 5 A — khác người cũng trả `trung`), nay
  `trung` hiện câu vàng chứ không báo "Đã hoàn" → không nuốt lệnh im lặng.
- Kết quả: `thu_HOANTIEN2b.js` gốc 0/39 · code mới 39/0; đột biến 54/54 BẮT (đối chứng 142/0 · 39/0); client build lại.

## Rà soát lần 4 (`/ra-soat`, agent độc lập mới — báo cáo chép nguyên văn)

KHÔNG ĐẠT, nhưng không còn lỗi NẶNG nào. Hai lỗi NẶNG của lần soát 3 đã đóng thật. Còn 5 lỗi NHẸ. Theo LUAT §6.5, chỉ còn lỗi nhẹ thì làm vòng sửa 4 ngay trong phiếu, không cần hỏi chủ quán.

Kết luận từng lỗi NẶNG cũ (đọc code thật lượt này):

**(1) `trung` báo "Đã hoàn" — ĐÃ ĐÓNG.**
- `hoanTien.js:67` `xetTraLoi` trả `'trung'` khi `r.kq?.trung`, xét sau `bo_qua`, `da_dung`, `loi`.
- `HopHoan.jsx:98`: nhánh `trung` làm ba việc rồi `return`:
  - hiện `setVang(CAU_TRUNG)`;
  - đặt `ma_gui` mới cho form;
  - KHÔNG `baoXong`, KHÔNG `xong()`. Hộp vẫn mở.
- `HopHoan.jsx:94` gọi `sau` với `loi` undefined → bỏ mã treo (`hoanTien.js:61`). Khớp khuôn `ghiTien` ở `api.js:280-281`: 200 thì bỏ mã, kể cả khi `trung`.

**(2) Mã treo ghi sau khi gửi và chỉ trong bộ nhớ — ĐÃ ĐÓNG.**
- Ghi trước khi gửi: `HopHoan.jsx:90` gọi `maTreo.truoc` chạy đồng bộ, trước `await gui` ở `:91`.
- Ghi vào sổ phiên: `truoc` → `dat` ghi qua `khoMaGhi` (`api.js:739` = `docMaGhi`/`luuMaGhi`, `api.js:151-152`, sessionStorage `pos_ma_ghi_tien`).
- Mở lại hộp: `formMoi(du, () => maTreo.lay(order.id, …))` ở `HopHoan.jsx:81` → dùng lại đúng mã đang treo.
- Cách xét "lần đầu": `cu` = mã treo trùng mã đang gửi (`hoanTien.js:60`). Mọi bản ghi đều mang `chuaRo:true` (`:57`), nên tương đương `!cu?.chuaRo` của `ghiTien` (`api.js:283`).
- Luật bỏ / giữ ở `hoanTien.js:61` trùng `api.js:283-284`.
- Đụng khoá với `ghiTien`: không. Khoá `hoan:<id>` không có dấu cách và không bắt đầu bằng `/`, còn vân tay là `endpoint + ' ' + JSON` (`api.js:150`). Cả hai `dat` đều đọc hết sổ rồi ghi lại, giữ khoá khác. `grep pos_ma_ghi_tien|sessionStorage.clear` → chỉ `api.js:149`, không chỗ nào xoá cả sổ.
- `bo_qua` có làm kẹt nút không: không. Lượt bấm 2 thoát ở `:93` mà không `setDang(false)`. Nhưng lượt 1 vẫn đang bay và sẽ `setDang(false)` ở `:95`. `motLuot` nhả khoá trong `finally` (`hoanTien.js:46`). Lượt 2 gọi lại `truoc` với cùng mã, nên không đổi gì.
- Hộp bị gỡ giữa chừng rồi mở hộp mới cùng mã, hai lượt bay song song: máy chủ vẫn ghi MỘT lần. `motLan` tra mã trong giao dịch, đụng khoá chính thì đọc lại (`chongTrung.js:58-75`). Chủ quán có thêm `daGhi` trước PIN (`hoan/duong.js:57-61`).

```
KHÔNG ĐẠT  (0 NẶNG · 5 NHẸ — vòng sửa 4 theo LUAT §6.5)

LỖI TÌM ĐƯỢC:
1. HopHoan.jsx:87-103 + thu_HOANTIEN2b.js:202-208 (B7f) — Bài thử chỉ khoá lỗi NẶNG 1 cũ bằng regex dò chuỗi (E13), KHÔNG
   khoá thứ tự nhánh. Mình dựng đột biến đưa ĐÚNG lỗi cũ trở lại: dời dòng `if (viec === 'trung') {…return;}` xuống sau `xong();`.
   Khi đó `trung` lại chạy `baoXong('Đã hoàn …')` + `xong()`. Bản sao nháp /tmp/claude-0/s/268565415105/scratchpad/sv4 → thu_HOANTIEN2b.js
   39 đạt · 0 hỏng → SỐNG. B7g chỉ gọi `xetTraLoi` + vẽ KhungHoan, không chạy `bam`.
   Vá gọn: dời trình tự của `bam` (truoc → gui → xetTraLoi → sau → việc của hộp) thành một hàm thuần trong hoanTien.js, trả
   { bao | vang | dong | maMoi }, rồi gọi thật trong bài thử với `trung`. Thêm đột biến "trung → xong". — K3 — NHẸ (code hôm nay đúng; khoá thiếu).
2. hoanTien.js:68 (CAU_TRUNG) + HopHoan.jsx:96 (lời 409) — Câu nhắc "yêu cầu chờ duyệt ở Việc › Cần duyệt" (bản vá lỗi 6 của lần 3)
   chỉ người xin tới chỗ họ KHÔNG xem được:
   - nhân viên không mở được tab Cần duyệt (Viec/index.jsx:28 `tabDau` → 'hom-nay' khi không phải quản lý);
   - yêu cầu hoàn chỉ hiện cho người duyệt được chọn hoặc chủ quán (server/viec/duLieu.js:26 CHON, :399).
   Nên người xin tìm theo lời này sẽ không thấy gì. — K1 — NHẸ.
3. hoanTien.js:68 — CAU_TRUNG chép lại câu của `cauDaGhi` (api.js:383-386). Có thể gọi `cauDaGhi(null, '<câu thêm>')` (phone null → bỏ vế số dư).
   Tương tự, luật bỏ / giữ mã có HAI bản: api.js:283-284 và hoanTien.js:61. Đổi luật ở ghiTien sẽ không tự sang hộp hoàn.
   — LUAT §2 "một quy tắc một hàm" / K4 — NHẸ.
4. HopHoan.jsx:98 — Khi `trung`, hộp vẫn hiện "Còn hoàn được tối đa" cũ (`du.tran`, :31), và danh sách "Đã hoàn" phía sau chưa tải lại
   (tới lúc đóng hộp mới tải). Khuôn ViKhach.jsx:54 gọi `onDoi?.()` để làm mới số. Không đụng tiền: máy chủ kiểm trần.
   — K4 (khuôn cùng loại) — NHẸ.
5. viec/HOAN-TIEN-2b/trang_thai.md:119 — Phát hiện ghi ngân sách "~850 dòng"; diff thật là 970 dòng thêm (git diff --stat 2982b03^ HEAD).
   trang_thai.md vẫn thiếu kết quả `tu_chay/cong.js chay`, mục CHƯA KIỂM và 1–3 thao tác thử tay (LUAT §6.3-6.4 — lần 1, 2, 3 đều đã nêu).
   — K1 (số cũ sau vòng sửa) — NHẸ, thủ tục.

NGHI NGỜ:
- Sổ phiên hỏng: `luuMaGhi` nuốt lỗi (api.js:152; ví dụ Safari riêng tư, hết chỗ). Khi đó mã treo không sống qua lần mở lại hộp,
  chỉ còn sống trong form của hộp đang mở. Cùng giới hạn với ghiTien; chưa đo trên máy quầy.
- Một khe hẹp (khuôn ghiTien cũng có):
  1. lượt 1 bay;
  2. hộp bị gỡ (điều hướng);
  3. mở lại chi tiết đơn → GET /hoan/don đọc TRƯỚC lúc ghi xong;
  4. lượt 1 xong → bỏ mã treo (hoanTien.js:61);
  5. mở hộp → mã MỚI, trên trần cũ.
  Hôm nay chặn được nhờ người dùng thấy thông báo "Đã hoàn" của lượt 1; trần chỉ chặn phần vượt. Chưa dựng được trên Turso thật.
- NT3 "ma_gui một lần mỗi lần mở hộp": máy đọc khác (mã treo dùng lại qua lần mở hộp — Phát hiện dòng cuối). Vẫn chờ chat xác nhận cách đọc.
- Khi mã treo thuộc một yêu cầu đã bị TỪ CHỐI và người dùng gõ thân khác: máy chủ trả 409 → hộp báo "Lần hoàn trước của đơn này ĐÃ ghi" rồi đóng.
  Nói đúng là đã ghi yêu cầu, nhưng dễ hiểu nhầm là đã chi tiền.

NGHIỆM THU: 9/9 mục có bằng chứng (NT3 kèm nghi ngờ cách đọc ở trên) · mục thiếu: không.
- NT1: B1, B1b, B1c, B1d, B1e, B1f.
- NT2: B2, B3, B4, B4b, B7c, H39c (thu_HOANTIEN2.js — mình chạy 142/0).
- NT3: B5, B5b, B6, B7, B7b, B7d, B7e, B7f, B7g, B8, B8b, B8c.
- NT4: B9, B9b, H39d, H39d2, E9f2 (thu_HUYLIEN2.js:643-652 — chỉ đọc diff, không chạy).
- NT5: B11, B11b, B12, B12b, B12c, H39b (in trình duyệt 80mm theo Q6).
- NT6: B11, B15, B15b, B15c, H39e, H39e2.
- NT7: B10, H39f.
- NT8: B13, B14, B16, B17.
- NT9: ban_mau_pos/thu/thu_hoantien.js — mình chạy 26 đạt · 0 hỏng. Số 408/0 của chay_thu.sh tin theo trang_thai.md.

Các mục soát:
1. K3:
   - thu_HOANTIEN2b.js: HEAD 39/0, gốc /tmp/claude-0/s/268565415105/scratchpad/goc 0/39 (mình chạy cả hai). Khớp bang_chung_do.txt (SỐ CA 39).
   - Dò nối bỏ chú thích trước (thu_HOANTIEN2b.js:20) → marker trong chú thích không làm xanh.
   - Mình chạy lại 5 đột biến mới của vòng 3 (BV-TRUNG-BAO-XONG, VS-TREO-SAU-KHI-GUI, VS-HOP-TREO-SAU-GUI, VS-TREO-BO-NHO, BV-NEN-KHOA), có đối chứng 39/0 → 5/5 BẮT.
   - Lỗ còn lại: lỗi 1 (đột biến của mình SỐNG). VS-HOP-TREO-SAU-GUI và VS-TREO-BO-NHO cũng chỉ bị bắt bằng regex B7f.
2. K4:
   - grep `.trung` ở client/src: 5 chỗ. Bốn chỗ mang mã lượt bấm (ViKhach:54, Orders:276, GiftCardKhach:86, hoanTien:67) đều xử lý `trung`;
     KhoMaAhamove:33 là `r.trung` khác nghĩa.
   - grep `maTreo`: chỉ HopHoan.jsx:14, :81, :90, :94.
   - Nút đóng: Thôi (:62) và nền (:75) đều có ca.
   - Chưa xử lý: lỗi 3, lỗi 4.
3. K5 — các luồng hợp lệ đi qua điều kiện mới:
   - (a) mã treo chưa được máy chủ ghi, gửi thân khác → máy chủ ghi bình thường;
   - (b) mã treo đã ghi, cùng thân → câu vàng; bấm lần nữa → mã mới, ghi lần hoàn thật thứ hai;
   - (c) mã treo đã ghi, thân khác → 409, hộp đóng một lần; mở lại thì dùng mã mới;
   - (d) đổi người đăng nhập cùng tab → như (b)/(c), đúng Câu 5 A;
   - (e) nền / Thôi khoá tối đa 20 s (HAN_QUAY.MAC_DINH_MS, api.js:94) rồi mở lại;
   - (f) 4xx lần đầu thì bỏ mã — máy chủ không lưu mã khi `huy` (chongTrung.js:9, :62).
   Không luồng nào bị chặn hẳn; (c) chỉ phiền.
4. K1: lỗi 2, 5. Các chú thích khác khớp code: HopHoan.jsx:4-6, hoanTien.js:19, :50-53, api.js:738-740.
5. Đường tiền:
   - Máy chủ tự tra đơn, trần, cách và người duyệt (hoan/duong.js:44-70). `so_tien` chỉ là số xin, bị kiểm ≤ trần.
   - Thân dùng để băm chống trùng không chứa PIN (duong.js:55-56).
   - Máy chủ chỉ đổi đúng hai ngoại lệ được duyệt: viec/duLieu.js:191, :285; hoan/duLieu.js:60; hoan/duong.js:40.
   - Màn không tính tiền.
6. P1:
   - Commit dist 1252a8fb nằm sau commit src c490514c; a454e47e chỉ đụng cong_cu; 16a5b65d chỉ đụng viec/.
   - Lần chạy `--day-du` của mình quá 300 s, chạy nền không kịp ra kết quả → dùng kết quả do phiên chính đưa ("KHỚP", PASS 241 · FAIL 0).
7. Nghiệm thu: như trên.
8. Đơn giản:
   - Lỗi 3 (hai bản luật mã + câu trung chép lại).
   - Gợi ý gộp `bam` thành hàm thuần (lỗi 1): vừa gọn, vừa bài thử chạy được hành vi.
   - `truoc` trả `cu` để nơi gọi đưa lại vào `sau` — gói vào cùng hàm trên thì bỏ được cách truyền này.
   - Ngân sách 970/1.000 — sát ngưỡng dừng. Vòng sửa 4 nên làm bằng cách gọn lại code, không thêm.
   - Quy tắc đối soát: có (DongHoanTien / máy chủ 2a).

CHƯA SOÁT ĐƯỢC:
- Bấm thật trên trình duyệt: F5 / chuông / điều hướng giữa lúc gửi; Safari sessionStorage.
- Turso / Render thật (GET đọc trước commit).
- Mở cùng đơn ở tab / máy khác: sổ phiên không chung — giới hạn sẵn của ghiTien.
- `--day-du` trọn bộ (chạy nền quá giờ), `tu_chay/cong.js chay`, `chay_thu.sh` trọn bộ.
- Chỉ chạy 5/54 đột biến của máy, cộng 1 đột biến của mình.
- thu_HUYLIEN2.js E9f2 chỉ đọc diff.

BÀI HỌC:
- KHOÁ: ca HÀNH VI cho trình tự bấm gửi của hộp (gọi thật hàm thuần, với trung / 409 / lỗi / bỏ qua) thay cho regex dò nối.
  Đột biến bắt buộc = "đưa đúng lỗi người soát báo trở lại", kể cả kiểu DỜI DÒNG — không chỉ xoá dòng (K3 TACH-GL).
- KHOÁ: phép tĩnh — câu báo của màn nhắc tới một tab / chỗ xem thì người nhận câu phải mở được chỗ đó (hoặc ca thử theo vai trò).
- NGUYÊN TẮC (K1): câu chỉ đường cho người dùng ("xem ở X") phải kèm file:dòng của luật ai được mở X. Bản vá lỗi 6 thêm một chỉ dẫn sai vì không tra quyền tab.
- NGUYÊN TẮC (LUAT §2): đã có hàm chung (cauDaGhi, luật bỏ / giữ mã của ghiTien) thì GỌI hoặc tách ra dùng chung, không chép lại bản thứ hai.
```

Thông tin nên lưu nhớ: không có gì mới về chủ quán. Mọi điều trên đều lấy từ code và file trong kho lượt này, không lấy từ bộ nhớ.

## Vòng sửa 4 (sau rà soát lần 4 — 0 NẶNG · 5 NHẸ → làm trong phiếu theo LUAT §6.5, không gọi agent soát nữa)
- Lỗi 1 (K3 — thứ tự nhánh chỉ khoá bằng regex; đột biến "dời dòng trung xuống sau xong()" của người soát SỐNG): cả trình tự bấm gửi dời thành hàm thuần
  `bamGui` (`utils/hoanTien.js`); `HopHoan.jsx` chỉ còn một lời gọi. Ca B7h gọi THẬT với trung / xong / 409 / lỗi / bỏ qua, so ĐÚNG thứ tự việc của hộp.
  Đột biến đưa ĐÚNG lỗi cũ trở lại kiểu DỜI DÒNG: BV-TRUNG-SAU-XONG → BẮT (B7h). Ba đột biến cũ của hộp (BV-HOP-GHI-MA-TREO, VS-HOP-TREO-SAU-GUI,
  BV-HOP-TRUNG-MA-MOI) nay bị ca hành vi B7h bắt, không còn nhờ regex.
- Lỗi 2 (K1 — lời chỉ tới tab Cần duyệt mà nhân viên không mở được: `Viec/index.jsx` `tabDau`; yêu cầu chỉ hiện cho người duyệt được chọn + chủ quán:
  `server/viec/duLieu.js` `CHON`): một hằng `XEM_DA_HOAN` = 'Xem mục "Đã hoàn" của đơn — yêu cầu chưa duyệt chỉ người duyệt được chọn và chủ quán thấy (Việc ›
  Cần duyệt)', dùng cho cả 409 và `trung`. Ca B7g · VS-CAU-CAN-DUYET (đưa lại câu cũ).
- Lỗi 3 (LUAT §2 — hai bản luật mã, câu `trung` chép lại): luật bỏ / giữ mã thành MỘT hàm `boMaGhi` (`utils/maGhi.js` mới, thuần); `api.js` `ghiTien` và
  `soMaTreo` cùng gọi (`ghiTien` đổi 2 dòng thành 1, cùng nghĩa — `thu_CHONGTRUNG1.js` vẫn 57/57). Câu `trung` = `cauDaGhi(null, …)` của api.js (bỏ `CAU_TRUNG`).
  Ca B7i (bảng 9 bộ đầu vào ngay trên / dưới ngưỡng 400 / 500 + hai chỗ gọi) · VS-GHITIEN-LUAT-RIENG, VS-TREO-LUAT-RIENG; B7h · VS-TRUNG-CHEP-CAU.
- Lỗi 4 (K4 — `trung` để trần / danh sách cũ): `bamGui` gọi `h.taiLai()` (Orders.jsx `taiHoan` — gom hai dòng tải cũ của `handleViewDetail` thành một hàm, đọc
  lại mà KHÔNG xoá số, hộp vẫn mở); hộp mở theo `duHoan?.id === selectedOrder.id` để trần về 0 sau khi đọc lại không gỡ hộp mất câu vàng (nút mở hộp vẫn theo
  `coNutHoan`). Ca B7h, B7f · BV-TRUNG-TAI-LAI, BV-ORDERS-TAI-LAI, BV-HOP-GIU-KHI-HET, BV-HOP-TAI-LAI-NOI.
- Lỗi 5 (thủ tục): số ngân sách đo lại (Phát hiện + `## Câu hỏi` Q3); kết quả `cong.js`, CHƯA KIỂM, thao tác thử tay ở báo cáo 7 mục dưới.
- NGHI NGỜ của lần 4: khe hẹp đọc trước khi ghi xong · sổ phiên hỏng · 409 sau từ chối → ghi `## Phát hiện`; NT3 cách đọc → vẫn chờ chat (Phát hiện cũ).
- Bài thử: `thu_HOANTIEN2b.js` HEAD trước vòng 4: 36 đạt · 5 hỏng (B0, B7h, B7g, B7i, B7f) · gốc 7a133ca 0 đạt · 41 hỏng · sau vá 41 đạt · 0 hỏng.
  Đột biến 63/63 BẮT (đối chứng 142/0 · 41/0). Bản lưu trước vá: nháp `truoc_v4/`.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
(`/soat-bao-mat`, subagent độc lập chỉ đọc, trên 2982b03c^..d904004c — sau vòng sửa 4. Lỗ hổng trước lọc: 0 · sau lọc: 0 — bước 2 không tìm được gì nên không có
bước 3 lọc. Báo cáo chép nguyên văn.)

# Soát bảo mật HOAN-TIEN-2b (2982b03c^..HEAD): không tìm thấy lỗ hổng

Không có lỗ hổng nào đạt ngưỡng (độ tin ≥ 0.7, mức HIGH hoặc MEDIUM) do nhánh này thêm vào.

Mình đã chạy `git log`, `git diff` trên `server` và `client/src`, rồi đọc ngữ cảnh ở `server/hoan/duLieu.js` dòng 100–190 và ở `client/src/components/InPhieu*` (hàm `taiLieuIn`). Không sửa file nào, không commit.

## Máy chủ (3 file)

- **`server/hoan/duong.js:40` và `server/hoan/duLieu.js:53-60`**
  - `docDon` giờ nhận cả `req.user` (lấy từ JWT) thay vì chỉ `username`.
  - Cờ `duoc_anh` dùng đúng vị từ `duocAnh(user, h)` ở dòng 164: vai trò owner/manager, hoặc `h.nguoi === user.username`. Câu SELECT có cột `nguoi`, nên vị từ chạy đúng.
  - Không có dữ liệu mới nào bị lộ, chỉ thêm một cờ đúng/sai.
  - Quyền thật vẫn do máy chủ kiểm mỗi lần: `ganAnh` ở dòng 170 và `docAnh` ở dòng 180 cùng gọi `duocAnh`.
- **`server/viec/duLieu.js:191` và `:285`**
  - Đường duyệt chung giờ trả thêm `{ hoan: { id, so_tien, cach, het } }` (lấy từ `thucHien`, dòng 141).
  - Chỉ người vừa duyệt nhận được, và họ vốn đã thấy các số này. Không có số tài khoản, PIN hay token trong đó.

## Màn quầy

- **`client/src/utils/hoanTien.js` `htmlPhieuChi`** (chuỗi HTML in qua iframe)
  - Mọi trường lấy từ máy chủ hoặc cài đặt đều đi qua hàm `thoat`, thoát đủ `& < > " '`: `tenQuan` (store_name), `in_lai`, `ma_don`, `ngay_ban`, `ten_khach`, `ly_do`, `nguoi_xin`, `nguoi_duyet`, `luc`, `in_luc`.
  - Nhãn là hằng số; `tien()` chỉ ra số.
  - Tiêu đề trong `taiLieuIn` là hằng 'Phiếu chi'.
  - Kết luận: không có XSS.
- **`client/src/components/KhoanHoan.jsx`**
  - Cờ `duoc_anh: true` gán ở phía màn sau khi duyệt (`HopDuyet.jsx`) chỉ để vẽ nút, quyền thật vẫn do máy chủ kiểm.
  - Ảnh tải lên đi qua `hoanApi.ganAnh`; máy chủ kiểm kiểu ảnh và quyền.
  - Ảnh hiện bằng thẻ `<img src=data:...>`, không phải chỗ chạy được mã.
- **`client/src/pages/Viec/HopDuyet.jsx` `TheHoan`**
  - Hiện `du_lieu.tai_khoan` qua React, không có sink HTML không an toàn.
  - Dữ liệu yêu cầu chờ duyệt do máy chủ trả và phần đó không đổi trong nhánh này. Lời chú thích ghi số tài khoản chỉ hiện khi máy chủ gửi.
- **Các file còn lại** — `HopHoan.jsx`, `Orders.jsx`, `GiaoViec.jsx` (XemAnh thêm tham số `lay`/`ten`), `SoSach`, `DoiSoat`, `BaoCaoHoan`, `Reports`:
  - Đều vẽ bằng JSX.
  - `grep` trên diff `client/src` không thấy `dangerouslySetInnerHTML`, `innerHTML`, `document.write` hay `eval`.
- **`client/src/utils/api.js` và `maGhi.js`**
  - `hoanApi` đi qua `api` chung, không thêm `fetch` trần.
  - Mã lượt bấm lưu ở sổ phiên, không chứa bí mật.
  - PIN chủ quán chỉ nằm trong thân POST, không được lưu.
  - `boMaGhi` là luật thuần, không ảnh hưởng bảo mật.

## Mình chưa soát

- Phần máy chủ hoàn tiền của việc trước (HOAN-TIEN-2a: giới hạn số lần nhập sai PIN, kiểm trần, kiểm số tài khoản) không nằm trong diff này.
- Câu hỏi ai thấy được thẻ chờ và số tài khoản khách cũng thuộc phần cũ, nhánh này không đổi, nên mình không soát lại.

SOÁT BẢO MẬT: ĐẠT

## Nghiệm thu — đếm từng mục (9/9 có bằng chứng; bài `cong_cu/thu_HOANTIEN2b.js` 41/0, `thu_HOANTIEN2.js` 142/0, `thu_HUYLIEN2.js` 152/0, bản mẫu 408/0)
1. NT1 nút Hoàn tiền chỉ khi còn hoàn > 0, đơn sàn không: B1, B1b, B1c, B1d, B1e, B1f.
2. NT2 hộp hoàn (số "25.000", lý do, 3 cách theo máy chủ, CK bắt số TK, màn không chặn trần): B2, B3, B4, B4b, B7c · H39c (vượt trần 400 VUOT_TRAN).
3. NT3 chủ quán PIN / người khác chọn người duyệt, `ma_gui`, khoá khi gửi: B5, B5b, B6, B7, B7b, B7d, B7e, B7f, B7g, B7h, B7i, B8, B8b, B8c (cách đọc "một mã mỗi lần
   mở hộp" — xem Phát hiện, chờ chat xác nhận).
4. NT4 thẻ Cần duyệt, số TK chỉ người được chọn + chủ quán, đường duyệt trả `hoan`: B9, B9b · H39d, H39d2 · `thu_HUYLIEN2.js` E9f2.
5. NT5 In phiếu chi, IN LẠI · LẦN n: B11, B11b, B12, B12b, B12c · H39b (in trình duyệt 80 mm theo Q6 đã duyệt).
6. NT6 ảnh biên lai, xem ảnh theo quyền: B11, B15, B15b, B15c · H39e, H39e2.
7. NT7 danh sách khoản đã hoàn: B10 · H39f.
8. NT8 Hoàn trả / Doanh thu thuần ở Báo cáo, Sổ sách, Đối soát: B13, B14, B16, B17.
9. NT9 bản mẫu: `ban_mau_pos/thu/thu_hoantien.js` 26/0 · `bash ban_mau_pos/chay_thu.sh` 408 đạt · 0 hỏng (382 + 26, số phép chỉ tăng).

## Thử tay trên điện thoại (LUAT §6.4)
1. Đăng nhập chủ quán → 📦 Đơn → mở một đơn đã thu tiền mặt → bấm "↩ Hoàn tiền" → gõ 25.000, lý do, PIN → "Hoàn ngay": thấy "Đã hoàn 25.000đ tiền mặt",
   chi tiết đơn có dòng khoản, số "còn hoàn" giảm; bấm "In phiếu chi" hai lần → tờ thứ hai có "IN LẠI · LẦN 2".
2. Đăng nhập nhân viên → cùng đơn → Hoàn tiền → Chuyển khoản (gõ số TK, ngân hàng) → chọn quản lý A → "Gửi duyệt". Đăng nhập quản lý A → Việc › Cần duyệt thấy
   thẻ có số TK; quản lý B KHÔNG thấy thẻ đó. A duyệt → bấm "Gắn ảnh biên lai" chụp ảnh.
3. Báo cáo › Hôm nay và Đối soát: thấy dòng "Hoàn trả" và "Doanh thu thuần" đúng số vừa hoàn.

## Báo cáo 7 mục
```
VIỆC:        HOAN-TIEN-2b — màn quầy hoàn tiền (nút, hộp, duyệt, phiếu chi, ảnh biên lai, khoản đã hoàn, Hoàn trả / Doanh thu thuần, bản mẫu)
ĐÃ SỬA:      máy chủ (2 chỗ được phép): server/viec/duLieu.js lamViec/duyet trả `hoan` · server/hoan/duLieu.js docDon cờ duoc_anh = duocAnh(user, h),
             server/hoan/duong.js truyền req.user.
             màn MỚI: client/src/utils/hoanTien.js (phép thuần + bamGui + soMaTreo + phiếu chi) · utils/maGhi.js (MỘT luật bỏ / giữ mã, ghiTien cùng gọi) ·
             pages/Orders/HopHoan.jsx · components/KhoanHoan.jsx · components/BaoCaoHoan.jsx.
             màn nối: pages/Orders.jsx (nút, taiHoan, dongHoan) · pages/Viec/HopDuyet.jsx (TheHoan, NutKhoan sau duyệt) · pages/Viec/GiaoViec.jsx (XemAnh `lay`) ·
             components/SoSach.jsx · DoiSoat.jsx · pages/Reports.jsx · utils/api.js (hoanApi, khoMaGhi, ghiTien gọi boMaGhi) · client/dist build lại.
             bản mẫu: ban_mau_pos/ban_mau_pos.html · DAC_TA.md · thu/thu_hoantien.js.
BÀI THỬ:     thu_HOANTIEN2b.js MỚI — gốc 7a133ca 0 đạt · 41 hỏng → 41 đạt · 0 hỏng · thu_HOANTIEN2.js [H39] gốc 138/4 → 142/0 · thu_HUYLIEN2.js E9f2 gốc 151/1
             → 152/0 · bản mẫu thu_hoantien.js gốc 2/24 → 26/0. Đột biến viec/HOAN-TIEN-2b/dot_bien.py 63/63 BẮT, đối chứng 142/0 · 41/0. Bằng chứng:
             bang_chung_do.txt. Bộ kiểm --day-du sau vòng sửa 4: dist KHỚP src · PASS 241 · FAIL 0 ·
             CẢNH BÁO 2 (packages.js:201, chú thích số dòng ở file ngoài việc) · thu_CHONGTRUNG1.js 57/0 (ghiTien đổi sang boMaGhi).
ĐÃ RÀ K4:    grep "status >= 400" client/src → 1 chỗ (maGhi.js — luật mã còn MỘT bản, ghiTien + soMaTreo cùng gọi) · grep "\.trung\b" client/src → 5 chỗ: ViKhach:54,
             Orders:276, GiftCardKhach:86, hoanTien.js xetTraLoi đều xử lý câu vàng; KhoMaAhamove:33 khác nghĩa · grep "maTreo" → chỉ HopHoan.jsx · nút đóng hộp
             hoàn: Thôi + nền đều khoá khi gửi (B8b, B8c) · khoá bấm đúp: hộp gửi + In phiếu chi + Gắn ảnh đều qua motLuot (B7b, B7d, B11b).
CHƯA KIỂM:   bấm thật trên trình duyệt / điện thoại (F5, chuông, điều hướng giữa lúc gửi; Safari riêng tư làm sổ phiên hỏng) · in iframe 80 mm trên máy in quầy
             thật · Turso / Render thật (GET /hoan/don đọc trước lúc ghi xong — khe hẹp ở Phát hiện) · mở cùng đơn ở hai tab / hai máy (sổ phiên không chung
             — giới hạn sẵn của ghiTien) · cách đọc NT3 chờ chat · thu_HUYLIEN2.js chỉ chạy được SAU commit (cụm bí mật — người gác) · ngân sách vượt
             (1.015 / 1.000 — Câu hỏi Q3) chưa được chủ quán quyết.
GIT:         d904004c HOAN-TIEN-2b: thu_HOANTIEN2b vòng sửa 4 — … · 865d839c HOAN-TIEN-2b: build client/dist (vòng sửa 4) (commit trạng thái sau đó — xem HEAD ĐÃ KIỂM)
BÀI HỌC:     KHOÁ 5 · NGUYÊN TẮC 5 · BỎ 2 — chi tiết ở ## Bài học
```

## Bài học
Sự cố gom từ việc này: 4 lần soát độc lập KHÔNG ĐẠT (lần 1–3 có lỗi NẶNG tiền, lần 4 chỉ NHẸ); vượt ngân sách 1.015/1.000; người gác chặn `git -C`, `$'…'`,
python kèm `&&`, `cd` giữa lệnh, `sed -i`, công cụ memory ([CC-LA]); kho nông làm đỏ 3 bài cũ; X12 CHONGTRUNG1 đỏ thất thường; E9f2 đỏ oan do bộ vẽ nông (K2).

KHOÁ
1. Ca HÀNH VI cho trình tự bấm gửi của hộp ghi tiền (gọi thật hàm thuần, so ĐÚNG thứ tự việc với trung / 409 / lỗi / bỏ qua / xong) thay cho regex dò nối — đã làm
   (B7h, `bamGui`). Lý do: lần 3–4 regex B7f để SỐNG đột biến dời dòng.
2. Mã chống trùng sống qua lần mở lại hộp + F5: ca "lượt 1 còn bay → hộp gỡ → mở lại PHẢI cùng mã", "F5 (sổ mới) PHẢI cùng mã" — đã làm (B7e).
3. Mọi nút đóng của hộp ghi tiền (Thôi, nền) khoá khi đang gửi, mỗi nút một ca + đột biến — đã làm (B8b, B8c).
4. MỘT luật bỏ / giữ mã (boMaGhi) cho mọi nơi giữ mã lượt bấm — đã làm (B7i, VS-GHITIEN-LUAT-RIENG / VS-TREO-LUAT-RIENG).
5. ĐỀ XUẤT (ngoài số dòng của phiếu, file trong Phạm vi nhưng chưa làm vì ngân sách): phép tĩnh `kiem_tra_truoc_khi_giao.js` — file màn gửi `ma_gui` mà không
   đọc `.trung` (hoặc không đi qua hàm xét trả lời chung) → đỏ; ca đỏ: bản HopHoan.jsx của vòng 2 (gửi mã, báo "Đã hoàn" mọi 200).

NGUYÊN TẮC (đề xuất thêm vào KHUON_LOI.md — ngoài Phạm vi, chat duyệt)
1. K4 — "Chép khuôn có sẵn" (ghiTien) phải liệt kê ĐỦ thuộc tính của khuôn gốc rồi đối chiếu từng cái: đánh dấu TRƯỚC khi gửi · sống qua F5 · cách báo `trung` ·
   luật bỏ / giữ. Đã gây: vòng 2 chép nửa khuôn (mã treo ghi SAU gửi, trong bộ nhớ) → lỗi NẶNG lần 3.
2. K7 — Mã chống trùng "một lần mỗi hộp" chỉ chống trùng TRONG hộp; đóng / gỡ hộp mà chưa có trả lời thì phải giữ mã, và tải lại chỉ an toàn sau khi máy chủ
   đã trả lời. Đã gây: lỗi NẶNG lần 1 (mã mới trên số cũ) và lần 2 (Thôi không khoá).
3. K5/K6 — Mở rộng phạm vi sống của mã chống trùng thì rà luôn luật báo `trung` (CHONG-TRUNG-1 Câu 4 B). Đã gây: lỗi NẶNG lần 3 (`trung` báo "Đã hoàn").
4. K1 — Câu chỉ đường cho người dùng ("xem ở X") phải tra luật ai mở được X (file:dòng). Đã gây: lần 4 lỗi 2 (nhân viên không mở được Cần duyệt).
5. LUAT §2 — Đã có hàm chung (cauDaGhi, luật mã của ghiTien) thì GỌI / tách ra dùng chung, không chép bản thứ hai. Đã gây: lần 4 lỗi 3.

BỎ
1. X12 CHONGTRUNG1 đỏ thất thường (PIN '2468' trùng tình cờ trong băm hex) — bài cũ, một lần; đã ghi Phát hiện kèm đề xuất.
2. Kho nông làm đỏ BH2 / SAOLUUDEM1 / NDAPI1 — đã có bước unshallow trong `/lam-viec` 1.3; một lần.

Dọn: không đề xuất xoá lời dặn nào ở việc này.

## Cổng PR (`node tu_chay/cong.js chay . 2982b03c^ HEAD viec/HOAN-TIEN-2b`, HEAD 8781d20e, cây sạch)
Nguyên văn các dòng ✗:
```
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
Truy nguyên (K2 — chưa kết luận "bắt oan", chỉ ghi số đo; KHÔNG sửa cong.js — bộ khung đóng băng, K8):
- `tu_chay/cong.js` phép A13 chạy `lenh_kiem_day_du` với `timeout: 900000` (900 s); hết giờ `spawnSync` giết tiến trình → `status` null → đỏ, đầu ra rỗng —
  khớp dòng ✗ không kèm lý do. Cùng phép A13, `npm test` (`lenh_bai_thu`) KHÔNG đỏ.
- Đo trên CÙNG HEAD 8781d20e, chạy RIÊNG (không việc nặng nào song song): `node kiem_tra_truoc_khi_giao.js --day-du` bắt đầu 06:01:20 UTC, ghi xong 06:17:30 UTC
  (≈ 970 s > 900 s) → `✓ dist đã commit KHỚP với src hiện tại` · `PASS 241 · FAIL 0 · CẢNH BÁO 2`.
- Kết luận: A13 đỏ vì máy mây này chạy `--day-du` lâu hơn hạn 900 s của cổng, không vì mã. Cổng trên GitHub (máy khác) cần chạy lại để xác nhận. Phát hiện cho
  bộ khung (làm sau khai trương — LUAT §7): báo rõ "quá hạn N s" khi `status` null thay vì dòng đỏ rỗng; hạn đo theo lần chạy riêng (K8 chiều ngược).
Các phép khác của cổng: không dòng ✗ nào khác.

HEAD ĐÃ KIỂM: 8781d20e

Chat ghép main (#246 KHOIPHUC-1) 18.12 chiều: chỉ xung đột client/dist (build lại). Chạy lại: HOANTIEN2b 41·0 · HOANTIEN2 142·0 · HUYLIEN2 152·0 · KHOIPHUC1 61·0 · DOISOAT1 140·0 · chay_thu.sh 408·0.
HEAD ĐÃ KIỂM: 892e23ca
