# HOAN-TIEN-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/HOAN-TIEN-2` · cây sạch lúc mở phiên.
- HEAD `6866111` · FETCH_HEAD `6866111` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  6866111 PHIEU: HOAN-TIEN-2 — hoàn tiền mặt / CK có duyệt + điểm khi hoàn + trả lượt mã giảm
  f0a7bce Merge pull request #234 from pos-tuquyduong/viec/GIO-O-1
  038b350 Merge pull request #233 from pos-tuquyduong/viec/SO-QUYET-DINH-8
  ```

## Đối chiếu bản chụp — phiên `tiep` 17.12 (bước 1)
- Nhánh `viec/HOAN-TIEN-2` · cây sạch. HEAD `eae3188` · FETCH_HEAD `eae3188` (bằng nhau — không kéo; hook mở phiên đã kéo 6866111 → eae3188).
- `git log --oneline -3`:
  ```
  eae3188 PHIEU: HOAN-TIEN-2 — chat ghi đúng tên file luật vào Phạm vi, bất biến I23, code ngay
  d921b62 GOP-HOAN-TIEN-2: ghép origin/main (#238–#242) cho máy làm tiếp
  7a64e23 PHIEU: HOAN-TIEN-2 — chat ghi: LAM-LAI-1 + LAM-TRON-1a đã gộp, gọi lại hàm có sẵn
  ```

## Tiến độ
- 16.12 · Bước 2–3: đọc phiếu, `QUYET_DINH_CHU_QUAN.md` (đợt 13.12, 11.12, 05.11, 08.11, 09.11), code vùng huỷ / hoàn / Cần duyệt / đối soát / mã giảm.
  Viết `ke_hoach.md`; agent phụ chỉ đọc soát kế hoạch 4 câu → sửa kế hoạch (trần dùng lại soTienHoan, dùng lại khung CAN-DUYET-2,
  thêm đường song song I8 / I1 / hoaDon / App KH / donThu chụp mã / refunds cũ, thêm ca thử, đủ cặp đột biến VS-/BV-). Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → commit, push, DỪNG. Chưa viết bài thử, chưa sửa code.
- 17.12 · Phiên `tiep`: kế hoạch được duyệt (Q1 đổi 3 cách, Q13 cách B). Đọc code mới gộp (LAM-LAI-1 `nguoi_duyet_chon`, LAM-TRON-1a `tienMatHoan` /
  `huyTienLe`, KENH-1a). Ghi `ke_hoach.md` mục 11 (dùng lại, 3 cách một trần, bố trí `server/hoan/`, Q13, ngân sách ~1.800 → đề xuất 2a / 2b). Làm 2a (máy chủ) trước.
- 17.12 · **HOAN-TIEN-2a (máy chủ) xong phần code:** bảng `pos_hoan_tien` + `pos_orders.discount_code_id` (`server/nang_cap/093_hoan_tien.js`);
  mục mới `server/hoan/` (`tinh.js` · `duLieu.js` · `duong.js`, mount `/api/pos/hoan`); loại việc `hoan_tien` trong khung Cần duyệt
  (`server/viec/`); trần chung 3 cách (`soTienHoan` + `hoanNgoaiDaGhi`); điểm khi hoàn (`truDiemHoan` không âm, dưới mỗi cách);
  trả lượt mã theo id (`traLuotMa`); Q13 cách B (doanh thu ngày bán, trừ hoàn ngày hoàn — `reports.js`, `doiSoat.js`); đường song song:
  két / đối soát, `donThu.js` (dọn đơn thử), `xoaTaiKhoan.js` (chặn khi còn yêu cầu chờ — Q7 XOA-TK-1; ẩn danh sau), `backup.js`,
  `hoaDon.js` (điểm hoá đơn), `damages.js` (trần đền), `refunds.js` (duyệt hoàn cũ đóng yêu cầu hoàn đang chờ), App KH `hoan_ngoai`
  (`donApp.js`, hợp đồng v60), bất biến I8 / I19 (`cong_cu/gia_lap/bat_bien.js`).
  Bài thử `cong_cu/thu_HOANTIEN2.js` 94 ca: gốc `eae3188` 7 đạt · 87 hỏng → đã vá 94 · 0 (`bang_chung_do.txt`).
  **Lệch kế hoạch 11.3:** chủ quán bấm hoàn luôn đi thẳng (nhập PIN), không có mã lỗi `TU_LAM_DUOC`.
- 2b (bản mẫu `ban_mau_pos/` + màn quầy + `dist`) CHƯA làm — hỏi ở `## Câu hỏi`.

## Kiểm (bước 6)
- `npm test -- --day-du` (17.12, HEAD c0d3e483): **PASS 236 · FAIL 0 · CẢNH BÁO 2** (hai cảnh báo có từ trước: `packages.js` route GET có lệnh ghi;
  chú thích trỏ số dòng cứng 6 > 5 — cùng 6 chỗ ở lần chạy trước khi sửa `thu_P26c.js`, chỉ số dòng trôi).
- Lần chạy đầu (HEAD f1b3eb7) FAIL 8 — đã xử lý hết:
  - 4 bài đọc lịch sử git (`thu_BH2` G1, `thu_SAOLUUDEM1` B3, `thu_NDAPI1` A2 phần "cũ 0", `thu_INCHU1` S1) đỏ vì kho nông → `git fetch -q --unshallow
    origin viec/HOAN-TIEN-2` (skill bước 1.3) → xanh, không sửa bài.
  - `thu_DOISOAT1` H2 (75 > 72 câu SQL) + `thu_DOISOATNHANH` B3 (13 → 22 câu sau khi khách bỏ): I8 / I19 thêm 3 câu đọc `sqlite_master` → gộp vào MỘT
    câu `cauTruc` giữ trong `ctx` (dùng chung trong một lượt) → 72 / B3 xanh, KHÔNG nới trần của bài.
  - `thu_CANDUYET2` C1a, `thu_NDAPI1` A2 (số dòng thêm 35 → 36): danh sách trắng so BẰNG (LUAT §6.7) — thêm đúng `hoan_tien` / 1 dòng gắn `/api/pos/hoan`.
  - `thu_P26c` D2b: bài dựng "đơn cũ" bằng đơn MỚI (đã mang `discount_code_id`) — dữ liệu cũ thật không có id → D2b xoá cả id khi kho có cột; thêm D2e
    (luật mới MA-GIAM-2, đỏ trên gốc). Bằng chứng ba bài cũ sửa ở `bang_chung_do.txt`.

## Đột biến (bước 4 — cổng A17 / A18)
`python3 viec/HOAN-TIEN-2/dot_bien.py` (17.12, bài a76ff30c): **ĐỐI CHỨNG XANH 97 · 0 — TỔNG 67 đột biến (21 VS · 46 BV) · BẮT 67 · SỐNG 0 · HỎNG 0 · LẠC 0.**
Lần chạy đầu (bài 483638d): BẮT 64 · SỐNG 3 (BV-DUYET-CHAN-DON, VS-DOANH-THU-MOI-DON-HOAN, BV-I19-HOAN-NGOAI) → thêm ca H18d, Q13f, H30c (đỏ trên gốc trừ
Q13f là ca K5 "giữ như cũ"), đổi mẫu bắt → cả 3 BẮT. Neo: `kiem_neo` 67 đột biến · 0 lỗi neo.

| Chỗ vá (file) | Đột biến | Kết quả (ca bắt) |
|---|---|---|
| `server/hoan/tinh.js` | VS-SO-TIEN-0 | BẮT H3d |
| `server/hoan/tinh.js` | BV-CK-BAT-BUOC-TK | BẮT H7a |
| `server/hoan/tinh.js` | VS-IN-LAI-LAN-1 | BẮT H9a |
| `server/hoan/duong.js` | BV-MA-GUI-BAT-BUOC | BẮT H28b |
| `server/hoan/duong.js` | BV-PIN-CHU-QUAN | BẮT H6c |
| `server/hoan/duong.js` | VS-QUAN-LY-LAM-THANG | BẮT H6a |
| `server/hoan/duong.js` | BV-ANH-KIEU-THAT | BẮT H8b |
| `server/hoan/duLieu.js` | BV-TRAN-HOAN | BẮT H22a |
| `server/hoan/duLieu.js` | VS-TRAN-BO-HOAN-TRUOC | BẮT H22c |
| `server/hoan/duLieu.js` | VS-CACH-VAO-VI-KHACH-LE | BẮT H7f |
| `server/hoan/duLieu.js` | BV-VAO-VI-KHONG-TK | BẮT H7f |
| `server/hoan/duLieu.js` | BV-VUOT-TRAN-LUC-XIN | BẮT H3b |
| `server/hoan/duLieu.js` | VS-VUOT-TRAN-BANG | BẮT H3c |
| `server/hoan/duLieu.js` | BV-VUOT-TRAN-LUC-DUYET | BẮT H18c |
| `server/hoan/duLieu.js` | BV-NGUOI-DUYET-CHON | BẮT H6a |
| `server/hoan/duLieu.js` | VS-BO-NGUOI-DUYET-CHON | BẮT H4a |
| `server/hoan/duLieu.js` | BV-CHU-DANG-CHO | BẮT H16b |
| `server/hoan/duLieu.js` | BV-MOT-YEU-CAU-CHO | BẮT H16 |
| `server/hoan/duLieu.js` | BV-DUYET-CHAN-DON | BẮT H18d |
| `server/hoan/duLieu.js` | BV-HUY-TIEN-LE | BẮT H21d |
| `server/hoan/duLieu.js` | BV-VAO-VI-GHI-VI | BẮT H7d |
| `server/hoan/duLieu.js` | BV-DIEM-HOAN | BẮT H10a |
| `server/hoan/duLieu.js` | VS-DIEM-AM | BẮT H11b |
| `server/hoan/duLieu.js` | VS-DIEM-DUOI-TAI-KHOAN | BẮT H11c |
| `server/hoan/duLieu.js` | VS-HET-THEO-TRAN | BẮT H22c |
| `server/hoan/duLieu.js` | BV-HET-REFUNDED | BẮT H2a |
| `server/hoan/duLieu.js` | BV-TRA-LUOT-MA-KHI-HET | BẮT H13c |
| `server/hoan/duLieu.js` | BV-ANH-MOT-LAN | BẮT H8a |
| `server/hoan/duLieu.js` | BV-ANH-CHI-CK | BẮT H8c |
| `server/hoan/duLieu.js` | BV-PHIEU-CHI-TIEN-MAT | BẮT H9c |
| `server/viec/duLieu.js` | BV-VIEC-NHANH-HOAN | BẮT H1d |
| `server/viec/duLieu.js` | VS-HET-HIEU-LUC-NUOT | BẮT H18c |
| `server/viec/duLieu.js` | BV-DONG-YEU-CAU-HOAN | BẮT H18b |
| `server/utils/tienDaTra.js` | BV-HUY-SAU-HOAN | BẮT H22b |
| `server/utils/tienDaTra.js` | VS-DA-TRA-SAU-HOAN-BO-HOAN | BẮT H22b |
| `server/routes/damages.js` | BV-DEN-SAU-HOAN | BẮT H24 |
| `server/routes/orders.js` | BV-DON-THU-DA-HOAN | BẮT H25 |
| `server/routes/orders.js` | BV-LUU-MA-ID | BẮT H13b |
| `server/utils/tienDaTra.js` | BV-TRA-MA-THEO-ID | BẮT H13c |
| `server/utils/diemThat.js` | BV-DIEM-TINH-HOAN-NGOAI | BẮT H10b |
| `server/utils/diemThat.js` | VS-KHONG-AM-MAC-DINH | BẮT H11f |
| `server/utils/doiSoat.js` | BV-KET-HOAN | BẮT H1f |
| `server/utils/doiSoat.js` | VS-KET-HOAN-DOI-CACH | BẮT H1f |
| `server/utils/doiSoat.js` | BV-TONG-HOP-HOAN-CK | BẮT H20a |
| `server/utils/doiSoat.js` | BV-SO-SACH-HOAN | BẮT Q13e |
| `server/hoan/tinh.js` | BV-DOANH-THU-NGAY-BAN | BẮT Q13a |
| `server/hoan/tinh.js` | VS-DOANH-THU-MOI-DON-HOAN | BẮT Q13f |
| `server/routes/reports.js` | BV-BAO-CAO-HOAN-TRA | BẮT Q13b |
| `server/routes/reports.js` | BV-SALES-HOAN-TRA | BẮT Q13c |
| `server/routes/reports.js` | BV-STAFF-HOAN-TRA | BẮT Q13d |
| `server/utils/donApp.js` | BV-APP-HOAN-NGOAI | BẮT H31 |
| `server/utils/donApp.js` | VS-APP-HOAN-NGOAI-CO-VAO-VI | BẮT H31 |
| `server/utils/donApp.js` | VS-APP-LO-SO-TK | BẮT H31 |
| `server/utils/donThu.js` | BV-DON-THU-BANG-HOAN | BẮT H32a |
| `server/utils/donThu.js` | BV-KET-HOAN-DON-THU | BẮT H32b |
| `server/utils/donThu.js` | VS-KET-HOAN-DON-THU-CK | BẮT H32b |
| `server/utils/xoaTaiKhoan.js` | BV-XOA-TK-CHAN-HOAN-CHO | BẮT H33a |
| `server/utils/xoaTaiKhoan.js` | VS-XOA-TK-CHO-HET-HAN | BẮT H33b |
| `server/utils/xoaTaiKhoan.js` | BV-XOA-TK-AN-DANH-HOAN | BẮT H33b |
| `server/utils/xoaTaiKhoan.js` | VS-XOA-TK-GIU-SO-TK | BẮT H33b |
| `server/routes/backup.js` | BV-SAO-LUU-KHONG-KHOI-PHUC | BẮT H34 |
| `server/routes/backup.js` | VS-SAO-LUU-XUAT-ANH | BẮT H34 |
| `server/routes/hoaDon.js` | BV-HOA-DON-DIEM-HOAN | BẮT H12c |
| `server/utils/donThu.js` | BV-DON-THU-CHUP-MA-ID | BẮT H32c |
| `server/routes/refunds.js` | BV-DUYET-HOAN-CU-DONG-YEU-CAU | BẮT H35 |
| `cong_cu/gia_lap/bat_bien.js` | BV-I19-HOAN-NGOAI | BẮT H30c |
| `cong_cu/gia_lap/bat_bien.js` | BV-I8-HOAN-NGOAI | BẮT H30a |

## Câu hỏi
Xem mục "Câu hỏi cho chủ quán" cuối `ke_hoach.md` (Q1–Q13, mỗi câu có đề xuất sẵn).

## Phát hiện
- `server/routes/damages.js:229` — đền bù "Hoàn tiền" cho đơn KHÔNG có SĐT: ghi `refund_amount` vào sổ sự cố nhưng không ghi khoản tiền ra nào
  (không ví, không két). Két cuối ngày sẽ thiếu đúng số đó mà Đối soát không biết. Ngoài phiếu — không sửa.
- `cong_cu/gia_lap/bat_bien.js:426–433` I19 ("khách nhận lại ≤ đã trả") chỉ đọc sổ ví + sổ đền; khoản hoàn tiền mặt / CK mới sẽ không được
  soát, và I8 (điểm từng đơn) sẽ báo đỏ oan, nếu file này không được thêm vào Phạm vi (xem Q9).
- Báo cáo doanh thu: đơn hoàn MỘT PHẦN vẫn tính đủ tổng đơn (như đền bù hôm nay) — Q13.
- `server/utils/xoaTaiKhoan.js`: `pos_yeu_cau.khach_sdt` có thể chưa được ẩn khi xoá tài khoản (soát kế hoạch nêu; máy chưa đọc kỹ `anDanh`). Ngoài phiếu.
  17.12 đã đọc: `BANG_AN_DANH` không có `pos_yeu_cau` — `pos_yeu_cau.khach_sdt` và `du_lieu` (số TK của yêu cầu hoàn CK) KHÔNG được ẩn khi xoá
  tài khoản. Khuôn có từ trước (yêu cầu huỷ cũng vậy). Ngoài phiếu — không sửa; đề xuất việc sau thêm `pos_yeu_cau` vào `BANG_AN_DANH`.
- Đơn đã `refunded` TRƯỚC HOAN-TIEN-2 (đường hoàn cũ `refunds.js`) giữ cách tính doanh thu cũ (bỏ khỏi doanh thu); chỉ đơn hoàn qua
  `pos_hoan_tien` mới theo Q13 cách B (an toàn nhất: hiện đúng như dữ liệu cũ — LUAT_XAY_APP §6.6).
- Hoàn MỘT PHẦN đơn còn tiền thừa trạng thái `cho` → tiền thừa chuyển `huy` (`huyTienLe`, cùng luật huỷ đơn LAM-TRON-1). Hoàn phần mà khách
  chưa lấy tiền thừa thì phần tiền thừa không còn trả — đúng theo LAM-TRON-1a, ghi lại để chủ quán biết.
- Neo đột biến của việc CŨ trôi vì HOAN-TIEN-2 đổi dòng (không phải lỗi code; `kiem_neo` của từng việc sẽ báo): HUY-1 (`doiSoat` đếm
  `SUM(so_tien)`, `donThu` dòng `'pos_hoan_tien_mat'];   // HUY-1:`), HUY-LIEN-2 (`viec/duLieu.js` `dongYeuCauHuy` WHERE / tham số, tham
  số `doiSoat`), KENH-1 (`reports.js` dòng `san_revenue`), NAP-1 (`diemThat.js` `const tru = Math.min(conTru, ...)`), NAP-1 / VOUCHER-2
  (`doiSoat` đếm `WHERE o.status = 'completed'`), NHU-CAU-1 (`damages.js` đếm `) return loi(`), XOA-TK-1 (`xoaTaiKhoan.js` `thamDangLam`).
- Hai người cùng duyệt / cùng bấm trên Turso thật: bài thử chạy libsql tệp cục bộ (một tiến trình); điều kiện chặn đua nằm trong câu ghi
  (`changes`), nhưng tranh chấp thật trên Turso chưa đo được.
- Giao diện quầy cho kết quả việc `hoan_tien` (ViecNoi, màn hoàn, in phiếu chi, chụp ảnh CK) là phần 2b — chưa làm.
