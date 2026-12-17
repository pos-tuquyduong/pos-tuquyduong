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
- 17.12 · Soát độc lập vòng 1: **KHÔNG ĐẠT** (13 lỗi — báo cáo nguyên văn ở dưới). **Vòng sửa 1** (bf00f809 → 8d0518b5), từng lỗi:
  1. `xoaTaiKhoan.js`: `pos_yeu_cau` vào `BANG_AN_DANH` (SĐT + `du_lieu.tai_khoan` → null) và `CHU_TU_DO` (`ly_do`, `ly_do_tu_choi`) — ca H33c dò số TK + SĐT
     trong MỌI bảng sau khi xoá.
  2. `refunds.js`: đơn đã có khoản hoàn có duyệt → đường hoàn ví cũ chặn ở CẢ tạo lẫn duyệt (`DON_DA_HOAN_TIEN` 409) — H36a, H36c; K5 H36d.
  3. Mỗi vế chặn của `chanDon` một ca (H27b nạp · H27c sàn · H27d thẻ · H27e gói · H27f `payment_status`) + VS/BV mỗi vế.
  4. Ảnh biên lai (Q10): chỉ người duyệt khoản / quản lý / chủ quán (`KHONG_QUYEN_ANH` 403) — H8d; K5 H8e (nhân viên là người duyệt); H8a đổi sang ql1.
  5. Nhật ký đơn đủ bước: từ chối (`tuChoi`), hết hạn (`ghiHetHan`), hết hiệu lực (`ghiHetHieuLuc`, `dongYeuCauHuy`) qua MỘT hàm `nhatKyHoanRoi`
     (`server/viec/duLieu.js`) — H29b (đủ 9 dòng, đúng lời), H18d.
  6. Khoản hoàn mới từ chối yêu cầu hoàn ví cũ đang chờ của đơn (cùng giao dịch) — H36b.
  7. I1: lúc hoàn = yêu cầu ví cũ đã duyệt HOẶC khoản hoàn cuối ở sổ mới; NULL là LỆCH — H30d (dùng sau → báo · dùng trước → không · không lúc hoàn → báo).
  8. `reports.js`: top món (`/daily`), `/products`, `/discounts` (tổng, theo mã, theo voucher, theo ngày), `orders_with_discount_code` dùng cùng vị từ
     doanh thu Q13 — Q13g.
  9. Chú thích: `backup.js` (HUY-1 về dòng `pos_hoan_tien_mat`), `hoan/duLieu.js` (require lười), `tienDaTra.js` (chú thích `soTienHoan`).
  10. `## Câu hỏi`, `## Phát hiện` viết lại (dưới).
  11. `tienMatHoan` + `coGoi` dời về `server/utils/tienDaTra.js` (orders.js, refunds.js, hoan/duLieu.js cùng gọi).
  12. Q13c–e so BẰNG phần tăng (100.000), H19 tiêm lỗi giữa giao dịch (trigger CSDL làm hỏng câu ghi ví SAU khi đã ghi sổ hoàn + yêu cầu → 5xx, rollback
      hết, bấm lại hoàn đúng một lần). H34 vẫn chỉ dò chữ trong `backup.js` — **CHƯA KIỂM** chạy sao lưu thật (bài `thu_SAOLUU2` phủ khung sao lưu).
  13. Đơn trả 100% bằng ví (chưa hoàn đồng nào): `DON_TRA_BANG_VI` "trả lại ví bằng Huỷ đơn" thay vì "không còn tiền để hoàn" — H36e.
  Bài thử 114 ca: gốc 9 đạt · 99 hỏng (lần 5) → đã vá 114 · 0. Đột biến 99 (33 VS · 66 BV): BẮT 99.

## Kiểm (bước 6)
- **Vòng sửa 1** — `npm test -- --day-du` (17.12, cây = HEAD 8d0518b5 + bài 25812a06): **PASS 236 · FAIL 0 · CẢNH BÁO 2** (cùng hai cảnh báo có từ trước:
  `packages.js:201` route GET có lệnh ghi; chú thích trỏ số dòng cứng 6 > 5 — `server/kho/tinh.js`, `thu_P20.js`, `thu_P26c.js` ×3, `thu_THONGBAOKM2.js`).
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
`python3 viec/HOAN-TIEN-2/dot_bien.py` (17.12, vòng sửa 1, bài 25812a06 · code 8d0518b5): **ĐỐI CHỨNG XANH 114 · 0 — TỔNG 99 đột biến (33 VS · 66 BV) · BẮT 99 · SỐNG 0 · HỎNG 0 · LẠC 0.** Neo: `kiem_neo` 99 · 0 lỗi neo.
Trước soát (bài a76ff30c): ĐỐI CHỨNG 97 · 0 — 67 đột biến (21 VS · 46 BV) · BẮT 67.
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
| `server/hoan/duLieu.js` | BV-CHAN-NAP | BẮT H27b (soát vòng 1) |
| `server/hoan/duLieu.js` | VS-CHAN-NAP-SAI-COT | BẮT H27b (soát vòng 1) |
| `server/hoan/duLieu.js` | BV-CHAN-SAN | BẮT H27c (soát vòng 1) |
| `server/hoan/duLieu.js` | VS-CHAN-SAN-SAI-COT | BẮT H27c (soát vòng 1) |
| `server/hoan/duLieu.js` | BV-CHAN-GOI | BẮT H27d (soát vòng 1) |
| `server/utils/tienDaTra.js` | VS-GOI-BO-THE | BẮT H27d (soát vòng 1) |
| `server/hoan/duLieu.js` | BV-CHAN-CHUA-THU-PS | BẮT H27f (soát vòng 1) |
| `server/hoan/duLieu.js` | VS-CHUA-THU-CHI-UNPAID | BẮT H27f (soát vòng 1) |
| `server/hoan/duLieu.js` | BV-ANH-QUYEN | BẮT H8d (soát vòng 1) |
| `server/hoan/duLieu.js` | VS-ANH-QUYEN-NHAN-VIEN | BẮT H8d (soát vòng 1) |
| `server/hoan/duLieu.js` | BV-ANH-NGUOI-DUYET | BẮT H8e (soát vòng 1) |
| `server/routes/refunds.js` | BV-DON-DA-HOAN-TIEN-TAO | BẮT H36a (soát vòng 1) |
| `server/routes/refunds.js` | VS-DON-DA-HOAN-TIEN-MOI-DON | BẮT H36d (soát vòng 1) |
| `server/routes/refunds.js` | BV-DON-DA-HOAN-TIEN-DUYET | BẮT H36c (soát vòng 1) |
| `server/hoan/duLieu.js` | BV-TU-CHOI-HOAN-VI-CU | BẮT H36b (soát vòng 1) |
| `server/hoan/duLieu.js` | VS-TU-CHOI-HOAN-VI-CU-SAI-DON | BẮT H36b (soát vòng 1) |
| `server/hoan/duLieu.js` | BV-LOI-TRA-BANG-VI | BẮT H36e (soát vòng 1) |
| `server/hoan/duLieu.js` | VS-LOI-TRA-BANG-VI-DAO | BẮT H22c (soát vòng 1) |
| `server/utils/xoaTaiKhoan.js` | BV-XOATK-YEU-CAU | BẮT H33c (soát vòng 1) |
| `server/utils/xoaTaiKhoan.js` | VS-XOATK-YEU-CAU-GIU-SO-TK | BẮT H33c (soát vòng 1) |
| `server/viec/duLieu.js` | BV-NHAT-KY-TU-CHOI | BẮT H29b (soát vòng 1) |
| `server/viec/duLieu.js` | BV-NHAT-KY-HET-HAN | BẮT H29b (soát vòng 1) |
| `server/viec/duLieu.js` | BV-NHAT-KY-DONG-YEU-CAU | BẮT H29b (soát vòng 1) |
| `server/viec/duLieu.js` | BV-NHAT-KY-HET-HIEU-LUC | BẮT H18d (soát vòng 1) |
| `server/viec/duLieu.js` | VS-NHAT-KY-SAI-LOAI | BẮT H18d (soát vòng 1) |
| `cong_cu/gia_lap/bat_bien.js` | BV-I1-LUC-HOAN-MOI | BẮT H30d (soát vòng 1) |
| `cong_cu/gia_lap/bat_bien.js` | VS-I1-NULL-CHO-QUA | BẮT H30d (soát vòng 1) |
| `server/routes/reports.js` | BV-TOP-MON-DT | BẮT Q13g (soát vòng 1) |
| `server/routes/reports.js` | BV-SAN-PHAM-DT | BẮT Q13g (soát vòng 1) |
| `server/routes/reports.js` | BV-CHIET-KHAU-DT | BẮT Q13g (soát vòng 1) |
| `server/routes/reports.js` | BV-CHIET-KHAU-MA-DT | BẮT Q13g (soát vòng 1) |
| `server/routes/reports.js` | VS-DT-O-SAI-BANG | BẮT Q13g (soát vòng 1) |

## Soát độc lập — vòng 1 (17.12, /ra-soat, HEAD f2685be9)
Báo cáo nguyên văn của agent soát:

**KHÔNG ĐẠT**

Tóm tắt ngắn: phần máy chủ 2a chạy được. Mình chạy lại `node cong_cu/thu_HOANTIEN2.js` trên HEAD f2685be9: **97 đạt · 0 hỏng**. Đường tiền chính đúng: máy chủ tự tính trần, câu ghi có điều kiện kiểm `changes`, mọi việc trong một giao dịch, giờ lấy qua `getNow`. Nhưng còn 3 lỗi nặng (dữ liệu khách, số doanh thu, vế chặn tiền không có bài thử) và vài lỗi nhẹ, nên chưa đạt.

---

**LỖI TÌM ĐƯỢC — NẶNG (tiền / dữ liệu khách)**

**1. Số tài khoản ngân hàng của khách không bị xoá khi khách xoá tài khoản.** Khuôn K4 + K3.
- `server/hoan/duLieu.js:79–83`: hàm `xin` chép `tai_khoan` (số TK · ngân hàng · tên chủ TK) vào `pos_yeu_cau.du_lieu`, kèm `khach_sdt`.
- `server/utils/xoaTaiKhoan.js:45–64`: `BANG_AN_DANH` không có `pos_yeu_cau`, và `CHU_TU_DO` cũng không có.
- Hệ quả: khách xoá tài khoản thì bản ở `pos_hoan_tien` được ẩn, nhưng bản chép trong `pos_yeu_cau` vẫn còn.
- Ca H33b chỉ soi `pos_hoan_tien`, nên câu "không còn số tài khoản" xanh oan.
- `trang_thai.md:135–137` ghi đây là Phát hiện "ngoài phiếu". Mình không đồng ý: chính việc này sinh ra bản chép mới; `server/**` nằm trong Phạm vi; kế hoạch Phần 6 đã hứa ẩn `tai_khoan`.

**2. Doanh thu bị tính thừa khi một đơn đi qua cả đường hoàn mới lẫn đường hoàn ví cũ.** Khuôn K4.
- `server/hoan/tinh.js:40–42`: `sqlTinhDoanhThu` giữ ở doanh thu mọi đơn `refunded` có dòng `pos_hoan_tien`. `SQL_HOAN_TRA` chỉ trừ số tiền của sổ mới.
- Ví dụ: đơn trả 50.000 tiền mặt + 50.000 ví.
  - Hoàn 50.000 tiền mặt qua đường mới → đơn vẫn `completed` (ca H22c xác nhận).
  - Sau đó `POST /refunds` rồi duyệt (`refunds.js:166`) → đơn `refunded`, ví nhận 50.000.
  - Kết quả: tiền bán ngày bán vẫn 100.000, "Hoàn trả" chỉ 50.000. Doanh thu thuần thừa 50.000 dù khách đã nhận lại đủ.
- `POST /refunds` (`refunds.js:113–135`) không chặn đơn đã có `pos_hoan_tien`.
- Không ca nào phủ tình huống này: Q13f chỉ thử đường cũ đi một mình, H35 chỉ thử lúc yêu cầu mới còn chờ.

**3. Ba vế chặn trong `chanDon` không có ca thử, không có đột biến.** Khuôn K3, đúng đường tiền.
- `server/hoan/duLieu.js:31–35`: chặn đơn nạp / gift (`laDonNap`), đơn sàn (`laDonKenh`), đơn gói / thẻ (`coGoi`), và vế `payment_status`.
- `grep "NAP|DON_CO_GOI|DON_SAN|kenh|gift"` trong `thu_HOANTIEN2.js` → 0 chỗ. `grep "laDonNap|coGoi|laDonKenh|chanDon|payment_status"` trong `dot_bien.py` → 0 chỗ.
- Kế hoạch H27 đã hứa các ca này; phiếu đòi "đột biến VS- + BV- mỗi vế chặn". Xoá dòng `laDonNap` (luật "nạp không hoàn") thì bài vẫn 97/97 xanh.

---

**LỖI TÌM ĐƯỢC — NHẸ / VỪA**

**4. Mọi nhân viên đều gắn được ảnh biên lai, trái quyết định Q10.**
- `server/hoan/duong.js:23` (cổng chung owner / manager / staff) và `:80`.
- Q10 chỉ cho "người duyệt hoặc quản lý / chủ quán". Ảnh chỉ gắn một lần, không thay → nhân viên gắn nhầm là khoá mất chỗ cho ảnh thật.
- Ca H8a lại dùng tài khoản `nv` để gắn, nên khoá luôn hành vi sai này.

**5. Nghiệm thu 1 "mọi bước ghi nhật ký" chưa đủ.** Khuôn K3 + K4.
- `server/viec/duLieu.js:317` (`tuChoi`), `:309` (`ghiHetHieuLuc`), và `ghiHetHan` không ghi dòng `pos_order_log` cho loại `hoan_tien`. Kế hoạch H9 / H29 hứa có xin · duyệt · từ chối · hết hiệu lực.
- Ca H29 chỉ đếm "≥ 3 dòng". Đơn đó có sẵn 1 dòng hoàn (chủ quán làm thẳng) + 2 lần in, nên ca xanh mà không kiểm xin / từ chối / ảnh / hết hiệu lực.

**6. Hoàn HẾT qua đường mới không đóng yêu cầu hoàn ví cũ đang chờ.** Khuôn K4.
- `server/hoan/duLieu.js:120–126` không từ chối `pos_refund_requests` còn `pending`. Đường huỷ thì có làm việc này (`orders.js:2084`).
- Hệ quả: yêu cầu cũ treo mãi (bấm duyệt ra 400), và chặn khách xoá tài khoản (`xoaTaiKhoan.js:89` đếm yêu cầu pending).
- H35 chỉ phủ chiều ngược lại.

**7. Bất biến I1 không được sửa như đã hứa ở Q9.** Khuôn K3 + K1.
- `cong_cu/gia_lap/bat_bien.js:56, 61`: đơn hoàn hết qua đường mới có `luc_hoan` = NULL. `String(null)` = `'null'`, chuỗi này lớn hơn mọi ngày dạng `'2026-…'`, nên I1 lặng lẽ bỏ qua mọi đơn hoàn mới.
- Ca H30a "I1 không lệch" xanh vì phép kiểm không còn tác dụng.
- Chú thích trong `kiem_tra_truoc_khi_giao.js` ("bất biến I8 · I19 · I1") là khẳng định suông.

**8. Q13 chưa áp đủ mọi chỗ ra doanh thu.** Khuôn K4.
- `server/routes/reports.js:77` (top món ở `/daily`), `:210` (`/products`), `:343–381` (`/discounts`) vẫn lọc `status = 'completed'`.
- Đơn hoàn hết qua đường mới bị rút khỏi báo cáo món của ngày bán (tức sửa ngày đã chốt), lệch với `total_revenue` của `/daily`.

**9. Chú thích sai (K1).**
- `server/routes/backup.js:160`: chú thích "HUY-1 … tiền mặt ra két khi huỷ đơn khách lẻ" bị dời sang dòng `pos_hoan_tien`; dòng `pos_hoan_tien_mat` mất chú thích.
- `server/hoan/duLieu.js:19`: ghi "routes/orders, routes/refunds nạp lại file này" — sai, chỉ có `viec/duLieu.js:165` nạp.
- `server/utils/tienDaTra.js:44–61`: chú thích của `soTienHoan` nay nằm trên `tienMatHoan` (đoạn code mới chèn vào giữa).

**10. `trang_thai.md` lỗi thời (K1).**
- Mục `## Câu hỏi` trỏ về Q1–Q13, đều đã được trả lời. Câu thật cần hỏi (làm 2b trên nhánh này hay phiếu mới — kế hoạch 11.5) chưa được ghi.
- Hai Phát hiện "I19 … xem Q9" và "Báo cáo … Q13" đã cũ.
- Thiếu dòng kết quả `node tu_chay/cong.js chay` (LUAT §6.3).

**11. Đặt sai chỗ (LUAT §3).**
- `coGoi` được xuất từ `server/routes/refunds.js:232` cho `server/hoan/duLieu.js:35` dùng. Quy tắc dùng ở ≥ 2 chỗ phải nằm ở `utils/`.
- `server/utils/tienDaTra.js:46` (utils) nạp lười `routes/orders.tienMatHoan` (route). Kế hoạch 11.1 hứa DỜI `tienMatHoan` sang `tienDaTra.js`; code làm ngược lại.

**12. Phép so yếu (K3).**
- Q13c, Q13d, Q13e so "≥ 100.000" trong khi số là tất định — luật đòi so bằng.
- H34 chỉ dò chuỗi trong `backup.js`, không chạy sao lưu thật.
- Ca H19 của kế hoạch (tiêm lỗi giữa giao dịch) bị bỏ, không ghi lý do.

**13. Báo lỗi sai nghĩa (nhẹ).** Đơn trả 100% bằng ví → trần 0 → xin hoàn ra 409 `DON_DA_HOAN_HET` "Đơn không còn tiền để hoàn", trong khi đơn chưa hoàn đồng nào (`server/hoan/duLieu.js:70`).

---

**NGHI NGỜ**

- **Quyền duyệt hai cổng.** `viec/duLieu.js` `coQuyenLoai` không xét quyền `approve_refund`. Đường hoàn ví cũ đòi quyền này (`refunds.js:152`). Quản lý bị chủ quán tắt quyền "duyệt hoàn" vẫn duyệt được hoàn tiền mặt / CK mới.
- **Điểm "không âm" có thể bị đòi lại sau.** `diemThat.js:139` tính lại cộng dồn từ đầu. Lần hoàn đầu chỉ trừ được 4 điểm (khách hết điểm); sau khi khách tích điểm từ đơn khác, lần hoàn sau của cùng đơn sẽ thu nốt phần trước đã tha. Kế hoạch Q8 có nêu "tính lại cộng dồn", nhưng có thể khác ý chủ quán "không bao giờ âm".
- **Huỷ sau khi hoàn một phần sửa báo cáo ngày đã qua.** `SQL_HOAN_TRA` lọc theo trạng thái đơn LÚC XEM, nên dòng "Hoàn trả" của ngày hoàn (đã qua) biến mất khi đơn bị huỷ sau đó — trái "ngày đã chốt không sửa".
- **App KH không thấy khoản "vào tài khoản" một phần.** Đơn còn `xong`: `hoan_ngoai` loại `vao_vi`, `hoan_vao_tai_khoan` null khi đơn chưa huỷ (`donApp.js:509, 546`). Chủ quán đã chốt "App thấy dòng đã hoàn".
- **I8 nới quá rộng.** Bất biến I8 (`bat_bien.js:222–228`) chấp nhận mọi số điểm trong khoảng, nên lỗi trừ thiếu bất kỳ trên đơn có hoàn tiền mặt / CK đều không bị bắt.
- **Thiếu bất biến đối soát riêng.** Không có I23 nối `pos_hoan_tien` cách `vao_vi` ↔ dòng ví 'refund', hay khoản hoàn ↔ yêu cầu đã `duyet`. LUAT §5 đòi quy tắc đối soát cho tính năng tiền mới.
- **Duyệt không trả id khoản hoàn.** `duLieu.duyet` (`viec/duLieu.js:268–270`) bỏ mất `hoan` từ `thucHien`, nên màn 2b phải đọc lại `GET /hoan/don/:id` mới in được phiếu chi ngay.

---

**Trả lời 8 mục soát**

1. **K3:** bằng chứng đỏ hợp lệ — gốc 8 đạt · 89 hỏng; 8 ca xanh trên gốc là tiền đề hoặc ca K5. Ca xanh oan / thiếu: H33b, H29, H30a (phần I1), các vế `chanDon`. So một chiều: Q13c–e.
2. **K4:** 13 đường song song đã vá: huỷ, xoá, duyệt hoàn cũ, đền, đơn thử, dọn thử, két / Đối soát, sao lưu, xoá TK, hoá đơn in lại, App KH, I8, I19. Còn hở 5 chỗ: `pos_yeu_cau` khi xoá TK (lỗi 1), đi cả hai đường hoàn (2), `pos_refund_requests` chờ (6), I1 (7), báo cáo món / chiết khấu (8).
3. **K5:** `chanDaHoan`, `tranDon` ở damages, chặn huỷ sau hoàn hết, chặn xoá TK — không thấy luồng hợp lệ nào bị chặn oan. Lỗi 13 chỉ là sai lời báo, không phải chặn oan.
4. **K1:** xem lỗi 7, 9, 10 và mục 11 (kế hoạch 11.1 so với code).
5. **Đường tiền:**
   - Máy chủ không tin số màn hình gửi: `so_tien`, `cach`, `tai_khoan` kiểm ở `hoan/tinh.js:18–34`; trần tính lại cả lúc xin (`duLieu.js:69`) lẫn lúc duyệt (`:106–107`); người duyệt kiểm bằng `timNguoiDuyetChon`.
   - Chặn đua: một yêu cầu chờ nhờ `ux_yeu_cau_cho` + kiểm `changes` (`:84`); câu chốt có điều kiện (`viec/duLieu.js:262`); đổi trạng thái đơn `AND status='completed'` + `changes` (`:121–122`).
   - Một giao dịch: `trongGiaoDich` rollback khi có `huy` (`wallets.js:184–193`). Giờ đều qua `getNow`.
6. **P1:** không đụng `client/src`, `client/dist`, `ban_mau_pos` (`git diff --name-only eae3188 HEAD -- client ban_mau_pos` → 0 file).
7. **Nghiệm thu:** xem dưới.
8. **Đơn giản:** chủ yếu là lỗi đặt chỗ (mục 11); đoạn tính hoàn trả ở `reports.js` lặp ba lần (`/daily`, `/sales`, `/staff`) — chấp nhận được. Quy tắc đối soát: có dòng `tongHop.hoan_tien` + I19, nhưng chưa có bất biến riêng (xem Nghi ngờ).

---

**NGHIỆM THU: 19/24 mục máy chủ có bằng chứng**

Có bằng chứng (19):
1. Xin → Cần duyệt → duyệt PIN / mật khẩu: H1c, H1d, H4d, H5
2. Chọn người duyệt, quản lý khác không thấy / không duyệt: H4a, H4c, H6a
3. Chủ quán thấy hết + làm thẳng bằng PIN: H4b, H6c, H6d
4. Két trừ lúc duyệt: H1f, H20b
5. Phiếu chi + "IN LẠI · LẦN n": H9a–c
6. CK ghi số TK: H7a, H7b
7. Ảnh biên lai một lần: H8a–c (có lỗi 4)
8. Điểm theo tỉ lệ: H10a, H10b, H12b
9. Điểm không âm: H11b, H11d
10. Một dòng lịch sử điểm + dùng `diemTruKhiHoan`: H11b, `diemThat.js:139`
11. Trả lượt đúng mã theo id: H13b, H13c, H15, K5c
12. Trả lượt một lần / chỉ khi hoàn hết: H14a–c
13. Chặn đua: H16, H17, H18, H18b–d
14. Đối soát ngày: H20a, H1f
15. Làm tròn tiền mặt: H21a–d
16. Cách "vào tài khoản": H7d–f
17. App KH `hoan_ngoai` + hợp đồng v60: H31
18. Q13 cho `/daily`, `/sales`, `/staff`, `soSach`: Q13a–f
19. Đồng bộ đường song song: H22b, H23, H24, H24b, H25, H32, H33a, H34, H35

Thiếu (5):
- Mọi bước ghi nhật ký (lỗi 5)
- Một giao dịch — chỉ có bằng chứng đọc code, không có ca tiêm lỗi (ca H19 của kế hoạch bị bỏ)
- I1 theo Q9 (lỗi 7)
- Ca chặn đơn nạp / gói / sàn (lỗi 3)
- Đột biến cho mỗi vế chặn — thiếu các vế của `chanDon` (lỗi 3)

**Thuộc 2b — chưa làm, đúng dự kiến:** hộp Hoàn tiền ở chi tiết đơn; thẻ Cần duyệt loại `hoan_tien` + kết quả cho người xin; in phiếu chi 80 mm trên trình duyệt; nút gắn / xem ảnh biên lai; dòng hoàn trên màn Đối soát; ba dòng "Tiền bán · Hoàn trả · Doanh thu thuần" ở màn Báo cáo / Hôm nay; bản mẫu `ban_mau_pos/` + `chay_thu.sh`; build `client/dist`; ca G1 (giao diện).

---

**CHƯA SOÁT ĐƯỢC**

- Hai người cùng duyệt trên Turso thật (bài thử chạy libsql tệp cục bộ).
- Chưa tự chạy `dot_bien.py` (67 đột biến) và chưa chạy lại bài trên code gốc.
- Chưa chạy `npm test -- --day-du`. Số 236/0 đo ở c0d3e483; từ đó tới HEAD không đổi file nào trong `server/` (`git diff --stat c0d3e483 HEAD` chỉ có bài thử + hồ sơ).
- `cong.js tinh` (base 62fefec9): ĐỎ chỉ ở A19 (thiếu dòng "HEAD ĐÃ KIỂM") và A20 (thiếu "SOÁT BẢO MẬT") — hai bước làm sau soát. Chưa chạy `cong.js chay`.
- Chưa kiểm sâu phép tính mới của I8.

---

**BÀI HỌC**

- **KHOÁ:** bài thử xoá tài khoản phải dò GIÁ TRỊ nhạy cảm (số TK, SĐT) trong MỌI bảng của kho sau khi xoá — không chỉ bảng chính.
- **KHOÁ:** mỗi `return loi(` trong hàm chặn mới phải có tên đột biến trong `dot_bien.py` (máy đếm được).
- **NGUYÊN TẮC:** vị từ doanh thu / đối soát dựa trên trạng thái đơn phải liệt kê mọi tổ hợp đường đưa đơn rời `completed` (mới + cũ, mới + huỷ), mỗi tổ hợp một ca.
- **NGUYÊN TẮC:** mọi đường đưa đơn rời `completed` đóng MỌI loại yêu cầu đang chờ (`pos_yeu_cau` + `pos_refund_requests`) qua MỘT hàm chung.
- **NGUYÊN TẮC:** bất biến được hứa sửa phải có ca "PHẢI lệch". Ca "không lệch" dễ xanh oan khi phép so gặp NULL.


## Câu hỏi
(Q1–Q13 của `ke_hoach.md` chủ quán đã trả lời 17.12 — không hỏi lại.)
- **C1 · Phần 2b (bản mẫu `ban_mau_pos/` + màn quầy + build `client/dist`):** làm tiếp trên nhánh này hay mở phiếu mới `HOAN-TIEN-2b`?
  Đề xuất: **phiếu mới** — phần máy chủ 2a đã lớn (máy chủ + bất biến: 22 file, +627 / −91 dòng; bài thử 797 dòng, 114 ca; 99 đột biến); gộp 2a trước cho chủ quán soát gọn, 2b đọc API đã chốt
  (`GET /hoan/don/:id`, `POST /hoan`, `/viec/yeu-cau/:id/duyet`). Ghi chú cho 2b: duyệt chung (`server/viec/duLieu.js` `duyet`) chưa trả `hoan`
  (id khoản vừa làm) — màn in phiếu chi ngay sau duyệt cần thêm một dòng ở đó (người soát vòng 1 nêu).
- **C2 · Quyền duyệt hoàn tiền mới có cần quyền "Duyệt hoàn tiền" (`approve_refund`) không?** Hôm nay: người được chọn (quản lý / chủ quán theo cài đặt
  mục Việc) duyệt được, KHÔNG xét quyền `approve_refund` — quyền đó chỉ đang chặn đường hoàn ví cũ (`refunds.js`). Quản lý bị chủ quán tắt quyền
  "duyệt hoàn" vẫn duyệt được hoàn tiền mặt / CK mới.
  Đề xuất: **có** — người không có `approve_refund` không hiện trong danh sách người duyệt hoàn tiền và không duyệt được (mỗi quy tắc một chỗ).
- **C3 · Điểm "không âm" và lần hoàn sau:** khách đã tiêu bớt điểm → lần hoàn đầu chỉ trừ được phần còn (vd 4 thay vì 50). Điểm tính lại CỘNG DỒN theo
  tổng đã hoàn (Q8), nên lần hoàn SAU của cùng đơn (khi khách đã có điểm mới) sẽ trừ nốt phần lần trước chưa trừ được — tổng trừ không vượt tỉ lệ
  đã hoàn, điểm không bao giờ âm. Đề xuất: **giữ như vậy** (đúng tỉ lệ, không âm); nếu chủ quán muốn "tha luôn phần thiếu" thì báo để sửa.

## Phát hiện
- `server/routes/damages.js:229` — đền bù "Hoàn tiền" cho đơn KHÔNG có SĐT: ghi `refund_amount` vào sổ sự cố nhưng không ghi khoản tiền ra nào
  (không ví, không két). Két cuối ngày sẽ thiếu đúng số đó mà Đối soát không biết. Ngoài phiếu — không sửa.
- `cong_cu/gia_lap/bat_bien.js:426–433` I19 ("khách nhận lại ≤ đã trả") chỉ đọc sổ ví + sổ đền; khoản hoàn tiền mặt / CK mới sẽ không được
  soát, và I8 (điểm từng đơn) sẽ báo đỏ oan, nếu file này không được thêm vào Phạm vi (xem Q9). → ĐÃ XỬ LÝ trong phiếu (Q9 duyệt): I19 cộng sổ hoàn
  (H30c), I8 tính điểm theo khoản hoàn (H30a), I1 lấy lúc hoàn sổ mới (H30d).
- Báo cáo doanh thu: đơn hoàn MỘT PHẦN vẫn tính đủ tổng đơn (như đền bù hôm nay) — Q13. → ĐÃ XỬ LÝ (Q13 cách B: tiền bán ở ngày bán, "Hoàn trả" trừ
  ở ngày hoàn — Q13a–g).
- `server/utils/xoaTaiKhoan.js`: `pos_yeu_cau.khach_sdt` có thể chưa được ẩn khi xoá tài khoản (soát kế hoạch nêu; máy chưa đọc kỹ `anDanh`). Ngoài phiếu.
  17.12 đã đọc: `BANG_AN_DANH` không có `pos_yeu_cau` — `pos_yeu_cau.khach_sdt` và `du_lieu` (số TK của yêu cầu hoàn CK) KHÔNG được ẩn khi xoá
  tài khoản. Khuôn có từ trước (yêu cầu huỷ cũng vậy). → Soát vòng 1: ĐÃ SỬA trong phiếu (việc này sinh bản chép số TK mới) — `pos_yeu_cau` vào
  `BANG_AN_DANH` + `CHU_TU_DO`, ca H33c dò mọi bảng.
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
- (soát vòng 1, nghi ngờ) Huỷ đơn SAU khi đã hoàn một phần: đơn huỷ rút khỏi tiền bán ngày bán (luật huỷ có từ trước) và dòng "Hoàn trả" của
  ngày hoàn cũng rút theo (`SQL_HOAN_TRA` lọc đơn còn tính doanh thu) — tổng hai ngày đúng, nhưng con số của ngày đã qua đổi. Cùng tính chất với huỷ
  đơn hôm nay (huỷ đơn ngày trước cũng rút tiền bán ngày trước). Không sửa; chủ quán biết.
- (soát vòng 1, nghi ngờ) App KH: trường `hoan_ngoai` chỉ có khoản hoàn tiền mặt / CK (Q12); khoản "vào tài khoản" một phần hiện ở lịch sử ví của
  khách (dòng "Hoàn tiền đơn …"), không ở thẻ đơn. Đúng hợp đồng v60.
- (soát vòng 1, nghi ngờ) Chưa thêm bất biến riêng I23 (khoản `vao_vi` ↔ dòng ví 'refund', khoản hoàn ↔ yêu cầu `duyet`): đối soát hôm nay có dòng
  `tongHop.hoan_tien` + I19 (khách nhận lại ≤ đã trả, cộng sổ hoàn) + I8 (điểm theo khoản hoàn). Bài `thu_DOISOAT1` H2 khoá trần câu SQL của Đối
  soát = 72 và đang đúng 72 — thêm I23 cần gộp câu đọc. Đề xuất việc sau (có thể cùng 2b).
- (soát vòng 1, nghi ngờ) I8 chấp nhận khoảng điểm trên đơn có khoản hoàn (dung sai làm tròn qua nhiều lần hoàn) — lỗi trừ thiếu NHỎ trong khoảng đó
  I8 không bắt; phần trừ điểm có ca riêng H10a–b, H11b–d, H12b (số tính tay).
