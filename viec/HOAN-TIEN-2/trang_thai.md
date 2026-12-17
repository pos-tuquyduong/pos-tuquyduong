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

## Đối chiếu bản chụp — phiên `tiep` 17.12 tối (bước 1)
- Nhánh `viec/HOAN-TIEN-2` · cây sạch. HEAD `9afefe0b` · FETCH_HEAD `9afefe0b` (bằng nhau — hook mở phiên đã kéo c0111a2e → 9afefe0b).
- `git log --oneline -3`:
  ```
  9afefe0b PHIEU: HOAN-TIEN-2 — chat trả lời C1–C5 (vòng sửa 4: chủ quán làm thẳng thì chỉ chủ quán thấy số TK; ảnh biên lai chỉ người được gắn)
  c0111a2e HOAN-TIEN-2: soát vòng 3 (vòng cuối) KHÔNG ĐẠT — còn lỗi lộ số TK; dừng hỏi C4, C5; đột biến 125/126, npm test 236·0
  ca1efc25 HOAN-TIEN-2: trạng thái — vòng sửa 2 (C2, lỗi 1–7, Đã xử lý hôm nay), 132 ca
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
- 17.12 · Soát độc lập vòng 2: **KHÔNG ĐẠT** (2 nặng + 5 nhẹ — báo cáo nguyên văn ở dưới). Chat POS trả lời C1–C3 (ghi ở `## Câu hỏi`).
  **Vòng sửa 2** (47f7f377 → ad8e686f), từng lỗi:
  - C2 (chủ quán: CÓ): quyền "Duyệt hoàn tiền" (`approve_refund`) — MỘT vị từ `coQuyen` (`server/middleware/auth.js`, `checkPermission` cũng gọi) →
    `coQuyenLoai` (`server/viec/duLieu.js`, bảng `QUYEN_LOAI`: huỷ → `cancel_order`, hoàn → `approve_refund`) dùng cho danh sách người duyệt
    (`nguoiDuyetChon` qua `duocDuyetLoai`), thẻ / chuông và cổng duyệt (`kiemDuyet` — 403 PERMISSION_DENIED kèm `required_permission`). Chủ quán luôn được.
    `orders.coQuyenHuy` gọi cùng `coQuyen`. Ca H37a–e (H37e K5: bật lại quyền → duyệt được).
  - Lỗi 1 (nặng): I8 nới "không âm" cho CẢ 3 cách — cột `hoan_duyet` = mọi khoản hoàn có duyệt (cả vào tài khoản); sổ hoàn gộp MỘT lần rồi JOIN (bỏ 3 câu
    lồng theo đơn — nghi ngờ DOI-SOAT-1 của người soát). Ca H11g (vào tài khoản, khách còn 4 điểm), H11h (đơn trộn), H11i (ca PHẢI lệch: 5 điểm lạ → báo).
  - Lỗi 2 (nặng): MỘT vị từ `coTaiKhoan` (`server/utils/helpers.js` — SĐT rỗng hoặc khoá `XOA-` = không tài khoản; `xoaTaiKhoan.js` lấy tiền tố từ đây).
    `cachCua` dùng nó; lúc xin và lúc duyệt kiểm `cachCua(o).includes(cach)` (một vị từ cho hộp + xin + duyệt). Lúc duyệt mà khách vừa xoá tài khoản →
    `VAO_VI_KHONG_DUOC` vào `HOAN_DA_DOI` → yêu cầu hết hiệu lực. Ca H33d, H33e. Đường huỷ cũ (`orders.js hoanVi`) cùng lỗ → `## Phát hiện` (Cấm đổi luật huỷ).
  - Lỗi 3: Đối soát — dòng "Huỷ đơn — hoàn vào tài khoản" trừ khoản "vào tài khoản" có duyệt của đơn huỷ sau đó (cùng câu SQL, trần 72 câu giữ nguyên). Ca H22d
    (có mốc giữa: đơn chưa huỷ → dòng huỷ không đổi).
  - Lỗi 4: nhật ký rời "chờ" (`roiChoHoan` thay `nhatKyHoanRoi`): TỪNG yêu cầu hoàn một câu đổi có điều kiện, chỉ dòng đổi thật (changes = 1) mới ghi nhật ký;
    ngoài giao dịch (hộp Cần duyệt, ghi hết hiệu lực sau rollback) nhật ký hỏng chỉ ghi log (không còn 500). Ca H38a (hai lượt xen nhau bằng MÓC TẤT ĐỊNH →
    đúng một dòng), H38b (hộp vẫn 200), H38c (duyệt vẫn 409 HET_HIEU_LUC).
  - Lỗi 5: đột biến tên riêng cho các vế còn thiếu — trạng thái (H3a / H14c), nợ (ca mới H27g: nợ 1đ, `payment_status` paid), chuyến giao LÚC XIN (H27h),
    vào tài khoản lúc duyệt (H33e), câu đổi `refunded` không đổi dòng (ca mới H19b: trigger RAISE(IGNORE) → 409, rollback hết).
  - Lỗi 6: dòng kết quả `node tu_chay/cong.js chay` ghi ở `## Kiểm` (bước 11.4).
  - Lỗi 7: H16 / H17 dùng `Promise.all` vì hai yêu cầu đi qua HTTP thật tới cùng một tiến trình libsql — không có chỗ móc giữa hai giao dịch mà không sửa
    mã chạy thật; chặn đua nằm ở chỉ mục duy nhất `ux_yeu_cau_cho` + kiểm `changes` (đột biến BV-MOT-YEU-CAU-CHO bắt). Kế hoạch hứa "móc tất định" — lệch
    ghi ở đây; nơi móc được không cần sửa mã (gọi thẳng hàm, H38a) thì đã móc tất định.
  - Nghi ngờ "Đã xử lý hôm nay" (lộ số TK khách — việc bảo mật, sửa luôn trong vòng này, 5ef4b423): hộp Cần duyệt lọc yêu cầu HOÀN đã xử lý bằng CÙNG vị từ
    `CHON` của thẻ chờ (người được chọn / chủ quán); yêu cầu huỷ giữ như cũ (LAM-LAI-1). Ca H37f (ql2 không được chọn không thấy, không lộ số TK; ql1 và chủ
    quán thấy) — đỏ trên gốc và trên 325f4f88.
  Bài thử 132 ca: gốc 10 đạt · 107 hỏng (lần 6) · bản trước vòng 2 (325f4f88) 118 · 14 → đã vá 132 · 0.
- 17.12 · Soát độc lập vòng 3 (vòng CUỐI, HEAD ca1efc25): **KHÔNG ĐẠT** — 1 lỗi NẶNG (lộ số tài khoản khách: chủ quán làm thẳng hoàn CK → mọi quản lý
  thấy ở "Đã xử lý hôm nay") + 4 lỗi nhẹ (báo cáo nguyên văn ở dưới). Máy đã đọc lại code: `server/hoan/duLieu.js:77,87` ghi `nguoi_duyet_chon` NULL khi
  làm thẳng; vế `nguoi_duyet_chon IS NULL` của `CHON` (`server/viec/duLieu.js:26`) cho mọi người xem thấy dòng đó ở `:408` — lỗi THẬT.
  Hết 3 vòng sửa mà còn lỗi lộ thông tin → theo LUAT_XAY_APP §6.5: **dừng, ghi `## Câu hỏi` (C4, C5), KHÔNG tự làm vòng sửa 4**. Chưa chạy soát bảo
  mật (bước 8b), chưa báo cáo 7 mục / bài học / cổng `chay` (bước 10–11) — làm sau khi chủ quán trả lời.
- 17.12 tối · Chat trả lời C4, C5 (phiếu 9afefe0b): ĐỒNG Ý vòng sửa 4 trong phiếu, sau đó chat soát thay. **Vòng sửa 4** (d788c651 → f1bcccd3):
  - Bài thử TRƯỚC (d788c651): H8f, H37g — chạy trên code chưa vá (c0111a2e): 132 đạt · 2 hỏng, đúng hai ca mới (nhân viên xem được ảnh; `chọn null`,
    ql1 và ql2 thấy số TK) — lỗi nặng của soát vòng 3 đo được bằng chạy thật, không chỉ đọc code.
  - Lỗi 1 (NẶNG, C4): `server/hoan/duLieu.js` `xin` — làm thẳng ghi `nguoi_duyet_chon` = chính chủ quán (`duyetBoi`), không còn dòng hoàn nào trống người
    duyệt → vế `IS NULL` của `CHON` không mở cho yêu cầu hoàn. Ca H37g; đột biến BV-LAM-THANG-CHON-RONG, VS-LAM-THANG-CHON-VAI-TRO.
  - C5: `docAnh` kiểm CÙNG vị từ `duocAnh` với `ganAnh` (một vị từ cho gắn + xem); `duong.js` truyền người xem. Ca H8f (nhân viên không duyệt → 403 không có
    ảnh; quản lý, chủ quán, nhân viên LÀ người duyệt → 200); đột biến BV-XEM-ANH-QUYEN, VS-XEM-ANH-CHI-VAI-TRO.
  - Lỗi 2 (nhẹ): máy tự đếm lại mốc dò đột biến của việc cũ bị nhánh làm trôi (so chuỗi ở eae3188 với HEAD) → ghi ĐỦ ở `## Phát hiện`.
  - Lỗi 3 (nhẹ): `nguoiDuyetChon` đọc quyền MỘT lần mỗi vai trò (không một câu mỗi người). Hành vi giữ — H37a, H37e, BV-C2-DANH-SACH.
  - Lỗi 4 (nhẹ): `roiChoHoan` nhận một đối tượng; câu "hết hiệu lực" thành hằng `DAT_HHL` dùng chung; câu chung của `dongYeuCauHuy` chỉ còn yêu cầu huỷ
    (yêu cầu hoàn đã đi `roiChoHoan`) — bỏ phần thừa làm BV-DONG-YEU-CAU-HOAN sống; đột biến đó chuyển sang làm lời gọi `roiChoHoan` không khớp dòng → BẮT H18b.
  - Lỗi 5 (nhẹ): dòng `node tu_chay/cong.js chay` ghi ở `## Kiểm`.
  Bài thử 134 ca: gốc 10 đạt · 108 hỏng (lần 7) · trước vòng 4 132 · 2 → đã vá 134 · 0. Đột biến 130 (46 VS · 84 BV): BẮT 130.
  Soát bảo mật (8b): 0 lỗ hổng — ĐẠT. **SOÁT LẦN CUỐI: chat soát thay** (LUAT §6.5, chat C4) — máy không gọi agent soát độc lập nữa.

## Kiểm (bước 6)
- **Vòng sửa 4** — `node tu_chay/cong.js chay`: ✗ chỉ A13 quá hạn 900 s (đo 1020 s, thoát 0) — chi tiết `## Kiểm cổng` cuối file.
- **Vòng sửa 4** — `npm test -- --day-du` (17.12, HEAD f1bcccd3, chạy SAU bộ đột biến, không chạy chung): **PASS 236 · FAIL 0 · CẢNH BÁO 2** (cùng hai
  cảnh báo có từ trước: `packages.js:201` route GET có lệnh ghi; chú thích trỏ số dòng cứng 6 > 5 — cùng 6 chỗ). Bài huỷ đơn cũ (K5 "huỷ đơn như cũ") nằm trong bộ này.
- **Vòng sửa 2** — `npm test -- --day-du` (17.12, HEAD ca1efc25): **PASS 236 · FAIL 0 · CẢNH BÁO 2** (cùng hai cảnh báo
  có từ trước: `packages.js:201` route GET có lệnh ghi; chú thích trỏ số dòng cứng 6 > 5 — cùng 6 chỗ như lần chạy vòng sửa 1). Chạy SAU khi bộ đột biến xong
  (không chạy chung).
  `node tu_chay/cong.js chay`: CHƯA chạy — dừng ở `## Câu hỏi` trước bước 11.4 (lỗi 6 vòng 2 / lỗi 5 vòng 3 còn mở, làm khi tiếp).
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
`python3 viec/HOAN-TIEN-2/dot_bien.py` (17.12, vòng sửa 4, bài + code 99c9bec6): **ĐỐI CHỨNG XANH 134 · 0 — TỔNG 130 đột biến (46 VS · 84 BV) · BẮT 130 · SỐNG 0 ·
HỎNG 0 · LẠC 0.** Neo: `kiem_neo` 130 · 0 lỗi neo. (Đổi neo theo code mới, mẫu bắt giữ nguyên: VS-BO-NGUOI-DUYET-CHON, BV-ANH-QUYEN, BV-ANH-NGUOI-DUYET,
BV-NHAT-KY-HET-HAN, BV-NHAT-KY-DONG-YEU-CAU, BV-NHAT-KY-HET-HIEU-LUC, BV-C2-DANH-SACH, BV-HET-HIEU-LUC-NGOAI-GD; đổi hẳn chỗ đột biến: BV-DONG-YEU-CAU-HOAN.)
`python3 viec/HOAN-TIEN-2/dot_bien.py` (17.12, vòng sửa 2, bài + code 75b43627): **ĐỐI CHỨNG XANH 132 · 0 — TỔNG 126 đột biến (44 VS · 82 BV) · BẮT 125 · SỐNG 1 ·
HỎNG 0 · LẠC 0.** Neo: `kiem_neo` 126 · 0 lỗi neo.
SỐNG: **BV-DONG-YEU-CAU-HOAN** (đổi `HOAN` → `HUY` trong câu đổi chung của `dongYeuCauHuy`) — bài xanh trọn. Lý do (đọc `server/viec/duLieu.js:346–351`): từ vòng
sửa 2, `roiChoHoan` đã đổi TỪNG yêu cầu hoàn chờ sang het_hieu_luc TRƯỚC câu chung, nên vế `HOAN` của câu chung không còn dòng nào để đổi — code thừa
(chính lỗi 4 "lặp câu SET" của soát vòng 3). Yêu cầu hoàn vẫn được đóng (H18b xanh nhờ `roiChoHoan`). Đột biến gỡ chính lời gọi `roiChoHoan` của
`dongYeuCauHuy` CHƯA chạy. Việc của vòng sửa kế tiếp: câu chung chỉ còn `loai = HUY`; BV-DONG-YEU-CAU-HOAN chuyển sang gỡ lời gọi đó.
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
| `server/viec/duLieu.js` | BV-DONG-YEU-CAU-HOAN | BẮT H18b (vòng 1) · SỐNG ở vòng sửa 2 (code thừa) · vòng sửa 4: bỏ phần thừa, đột biến làm lời gọi `roiChoHoan` của `dongYeuCauHuy` không khớp dòng → BẮT H18b |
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
| `cong_cu/gia_lap/bat_bien.js` | BV-I8-VAO-VI | BẮT H11g (soát vòng 2) |
| `cong_cu/gia_lap/bat_bien.js` | VS-I8-NOI-HET | BẮT H11i (soát vòng 2) |
| `server/utils/helpers.js` | VS-COTK-CHI-XET-RONG | BẮT H33d (soát vòng 2) |
| `server/hoan/duLieu.js` | BV-VAO-VI-LUC-XIN | BẮT H33d (soát vòng 2) |
| `server/hoan/duLieu.js` | BV-VAO-VI-LUC-DUYET | BẮT H33e (soát vòng 2) |
| `server/viec/duLieu.js` | BV-VAO-VI-HET-HIEU-LUC | BẮT H33e (soát vòng 2) |
| `server/viec/duLieu.js` | BV-C2-QUYEN-HOAN | BẮT H37a (C2) |
| `server/viec/duLieu.js` | VS-C2-SAI-MA-QUYEN | BẮT H37a (C2) |
| `server/viec/duLieu.js` | BV-C2-DANH-SACH | BẮT H37a (C2) |
| `server/viec/duLieu.js` | BV-C2-CONG-DUYET | BẮT H37c (C2) |
| `server/viec/duLieu.js` | VS-C2-LOI-SAI-QUYEN | BẮT H37c (C2) |
| `server/utils/doiSoat.js` | BV-DOI-SOAT-TRU-VAO-VI | BẮT H22d (soát vòng 2) |
| `server/utils/doiSoat.js` | VS-DOI-SOAT-TRU-MOI-DON | BẮT H22d (soát vòng 2) |
| `server/viec/duLieu.js` | VS-NHAT-KY-KHONG-XET-DOI | BẮT H38a (soát vòng 2) |
| `server/viec/duLieu.js` | BV-NHAT-KY-NGOAI-GD | BẮT H38b (soát vòng 2) |
| `server/viec/duLieu.js` | BV-HOP-NGOAI-GD | BẮT H38b (soát vòng 2) |
| `server/viec/duLieu.js` | BV-HET-HIEU-LUC-NGOAI-GD | BẮT H38c (soát vòng 2) |
| `server/hoan/duLieu.js` | BV-CHAN-TRANG-THAI | BẮT H3a (soát vòng 2) |
| `server/hoan/duLieu.js` | VS-CHAN-CHI-HUY | BẮT H3a (soát vòng 2) |
| `server/hoan/duLieu.js` | BV-CHAN-NO | BẮT H27g (soát vòng 2) |
| `server/hoan/duLieu.js` | VS-CHAN-NO-NGUONG | BẮT H27g (soát vòng 2) |
| `server/hoan/duLieu.js` | BV-CHAN-GIAO | BẮT H27h (soát vòng 2) |
| `server/hoan/duLieu.js` | VS-CHAN-GIAO-SAI-COT | BẮT H27h (soát vòng 2) |
| `server/hoan/duLieu.js` | BV-DOI-REFUNDED-CHANGES | BẮT H19b (soát vòng 2) |
| `server/hoan/duLieu.js` | VS-DOI-REFUNDED-CHANGES | BẮT H19b (soát vòng 2) |
| `server/viec/duLieu.js` | BV-DA-XU-LY-CHON | BẮT H37f (soát vòng 2) |
| `server/viec/duLieu.js` | VS-DA-XU-LY-SAI-LOAI | BẮT H37f (soát vòng 2) |
| `server/hoan/duLieu.js` | BV-LAM-THANG-CHON-RONG | BẮT H37g (soát vòng 3 — C4) |
| `server/hoan/duLieu.js` | VS-LAM-THANG-CHON-VAI-TRO | BẮT H37g (soát vòng 3 — C4) |
| `server/hoan/duLieu.js` | BV-XEM-ANH-QUYEN | BẮT H8f (C5) |
| `server/hoan/duLieu.js` | VS-XEM-ANH-CHI-VAI-TRO | BẮT H8f (C5) |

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


## Soát độc lập — vòng 2 (17.12, /ra-soat, HEAD 325f4f88)
Báo cáo nguyên văn của agent soát:

**KHÔNG ĐẠT**

Tóm tắt: cả 13 lỗi của vòng 1 đã được sửa thật trong code (mình đọc từng chỗ). Bài thử chạy lại trên HEAD 325f4f88 được **114 đạt · 0 hỏng**. `npm test` được **PASS 232 · FAIL 0 · CẢNH BÁO 2** (lần chạy không có `--day-du`). Hai đột biến mình chạy riêng đều bị bắt. Dù vậy vẫn còn **2 lỗi nặng** (một về điểm / Đối soát, một về ví) và vài lỗi nhẹ, nên chưa đạt.

---

### Kiểm lại 13 lỗi vòng 1 (đọc code, không tin hồ sơ)

| # | Đã sửa? | Bằng chứng |
|---|---|---|
| 1 | Có | `server/utils/xoaTaiKhoan.js:61–63`: `pos_yeu_cau` vào `BANG_AN_DANH` (SĐT, `$.tai_khoan` → null). `:75`: `CHU_TU_DO` thêm `ly_do`, `ly_do_tu_choi`. Ca H33c dò mọi bảng. |
| 2 | Có | `server/routes/refunds.js:127` (lúc tạo) và `:168` (lúc duyệt) trả `DON_DA_HOAN_TIEN`. |
| 3 | Phần lớn | H27b–f và `dot_bien.py:118–124` có đột biến cho nạp · sàn · gói / thẻ · `payment_status`. Còn thiếu vài vế — xem lỗi 6 bên dưới. |
| 4 | Có | `server/hoan/duLieu.js:157–162` (`QUYEN_ANH`). Ca H8d, H8e. |
| 5 | Có | `server/viec/duLieu.js:62–75` (`nhatKyHoanRoi`, `ghiHetHan`), `:324–336`, `:345–348`. Còn lỗi nhẹ — xem lỗi 4 bên dưới. |
| 6 | Có | `server/hoan/duLieu.js:118–119` từ chối `pos_refund_requests` còn pending. Ca H36b. |
| 7 | Có | `cong_cu/gia_lap/bat_bien.js:56–65`. Ca H30d. Mình chạy đột biến `VS-I1-NULL-CHO-QUA` → BẮT. |
| 8 | Có | `server/routes/reports.js:78, 211, 344–384` dùng `DT` / `DT_O`. Ca Q13g. |
| 9 | Có | `server/routes/backup.js:158` (chú thích HUY-1 về đúng dòng `pos_hoan_tien_mat`). `server/utils/tienDaTra.js:66–72`. |
| 10 | Phần lớn | `## Câu hỏi` đã viết lại (C1–C3). Vẫn **chưa có dòng kết quả `node tu_chay/cong.js chay`** (LUAT §6.3). |
| 11 | Có | `tienMatHoan`, `coGoi` đã dời về `server/utils/tienDaTra.js:41–52`. `orders.js`, `refunds.js`, `server/hoan/duLieu.js` cùng gọi. |
| 12 | Phần lớn | Q13c–e đã so BẰNG (`thu_HOANTIEN2.js:597–606`). H19 tiêm lỗi giữa giao dịch có thật (`:761`). H34 vẫn chỉ dò chữ (hồ sơ có ghi CHƯA KIỂM). |
| 13 | Có | `server/hoan/duLieu.js:70–72`. Ca H36e. |

---

### LỖI TÌM ĐƯỢC

**1. `cong_cu/gia_lap/bat_bien.js:172, 181, 228` — I8 báo đỏ oan khi hoàn "Vào tài khoản" cho khách đã tiêu bớt điểm.**
- Khuôn: K4 + K3. Mức: **NẶNG** (điểm / Đối soát production).
- Code trừ điểm "không âm" áp cho **cả 3 cách**: `server/hoan/duLieu.js:124` luôn truyền `khongAm: true`.
- Nhưng I8 chỉ nới cho tiền mặt / CK: `ngoai` bỏ `cach = 'vao_vi'` (`:172`), và nhánh chấp nhận "trừ chưa đủ" chỉ chạy khi `hoan_ngoai > 0` (`:228`).
- Khoản vào tài khoản nằm ở sổ ví (`hoan_r`), nên I8 đòi trừ đủ.
- Ví dụ: đơn 100.000 được 100 điểm, khách đã đổi quà còn 4 điểm, quán hoàn 50.000 "Vào tài khoản". Máy trừ 4 (đúng luật), I8 đòi 50 → Đối soát báo "đơn …: 96 điểm, đúng luật là 50".
- Đơn có cả tiền mặt lẫn vào tài khoản cũng lệch, vì phần vào tài khoản không được nới.
- Ca H30a xanh vì không có ca nào hoàn "vào tài khoản" cho khách thiếu điểm.

**2. `server/hoan/duLieu.js:47, 68, 111` + `server/routes/wallets.js:159` — hoàn "Vào tài khoản" được cho đơn của khách ĐÃ XOÁ tài khoản; tiền rơi vào ví chết.**
- Khuôn: K4 (chép cổng có sẵn thì chép luôn lỗ của nó) + K5. Mức: **NẶNG** (ví).
- Sau khi xoá tài khoản, `pos_orders.customer_phone` đổi thành `XOA-<id>` (`xoaTaiKhoan.js:32, 52`) — vẫn là chuỗi khác rỗng.
- Vì vậy `cachCua` vẫn cho chọn `vao_vi`, `xin` và `thucHien` không chặn, `ghiHoan` → `ghiVi` cộng tiền vào ví `XOA-<id>`. `ghiVi` không có phép chặn tiền tố `XOA-` (`wallets.js:115–145`).
- Kịch bản: khách xoá tài khoản, sau đó quay lại (có khi đã tạo tài khoản mới cùng SĐT) xin hoàn đơn cũ. Nhân viên thấy nút "Vào tài khoản", bấm duyệt. Tiền vào ví không ai dùng được, khách ra về tay trắng.
- Q1 nói rõ "cách thứ 3 CHỈ hiện khi đơn có khách CÓ tài khoản".
- Vị từ chép từ `hoanVi` (`orders.js:1876`). Đường huỷ cũ cũng có lỗ này (có từ trước, ghi Phát hiện).

**3. `server/utils/doiSoat.js:173` cùng với `:177–179` — Đối soát đếm hai lần một khoản "vào tài khoản".**
- Khuôn: K4. Mức: NHẸ (dòng thông tin, két không sai).
- Điều kiện: đơn được hoàn một phần "vào tài khoản", sau đó bị huỷ có lý do.
- Dòng ví 'refund' của khoản hoàn rơi vào `huy_don.hoan_tai_khoan`, vì câu lọc theo trạng thái đơn LÚC XEM (`o.status = 'cancelled' AND huy_ly_do_ma IS NOT NULL`).
- Cùng ngày đó, `hoan_tien.vao_vi` cũng đếm khoản này.

**4. `server/viec/duLieu.js:62–75, 324–327` — nhật ký "hết hạn" / "hết hiệu lực" có thể ghi trùng.**
- Khuôn: K7 (chặn đua). Mức: NHẸ (nhật ký).
- `nhatKyHoanRoi` đọc các dòng 'cho' rồi ghi nhật ký TRƯỚC câu UPDATE có điều kiện, và không gắn với `changes`.
- `hop()` gọi `ghiHetHan(csdl)` NGOÀI giao dịch (`:380`). `ghiHetHieuLuc` được gọi ngoài giao dịch (`viec/duong.js:132`).
- Hai quản lý mở hộp Cần duyệt cùng lúc sau khi một yêu cầu quá hạn → hai dòng "hết hạn". UPDATE thứ hai đổi 0 dòng nhưng nhật ký đã ghi.
- Thêm nữa: `ghiNhatKy` nhận `csdl` như `tx` nên ném lỗi → GET `/viec/hop` có thể trả 500 vì dòng nhật ký hỏng.
- Trước việc này, `ghiHetHan` là một câu UPDATE nguyên khối.

**5. `server/hoan/duLieu.js:29–38` cùng `viec/HOAN-TIEN-2/dot_bien.py` — vài vế chặn vẫn chưa có đột biến mang tên.**
- Khuôn: K3. Mức: NHẸ (vế status và nợ có ca chặn H14c / H27, nhưng không có đột biến tên riêng).
- Phiếu đòi "Đột biến VS- + BV- mỗi vế chặn"; bài học vòng 1 cũng là "mỗi `return loi(` một tên".
- Các vế còn thiếu:
  - `o.status !== 'completed'` (`DON_KHONG_HOAN_DUOC`)
  - `debt_amount > 0`
  - `donGiaoDangChay` lúc XIN (chỉ có `BV-DUYET-CHAN-DON` gỡ cả khối lúc duyệt)
  - `VAO_VI_KHONG_DUOC` lúc duyệt (`:111`)
  - `u.changes !== 1` sau câu đổi 'refunded' (`:129`)

**6. `viec/HOAN-TIEN-2/trang_thai.md` mục `## Kiểm` — thiếu dòng kết quả `node tu_chay/cong.js chay`.**
- Khuôn: K6 (LUAT §6.3). Mức: NHẸ.
- Lỗi 10 của vòng 1 vẫn còn phần này.

**7. `cong_cu/thu_HOANTIEN2.js:382–393` — H16 / H17 dùng `Promise.all` thay vì "móc tất định" như kế hoạch H16 hứa.**
- Khuôn: K3. Mức: NHẸ.
- Phần chặn đua nằm ở chỉ mục duy nhất và `changes` nên vẫn đúng, và đột biến `BV-MOT-YEU-CAU-CHO` bị bắt.
- Nhưng bài không chứng minh được hai giao dịch xen kẽ thật. Kế hoạch đã đổi mà hồ sơ không ghi lý do.

---

### NGHI NGỜ

- **Điểm "tha" bị đòi lại qua đường khác (gắn với C3).** `truDiemHoan` tính lại cộng dồn (`diemThat.js:139`). Hoàn tiền mặt mà khách thiếu điểm → chỉ trừ tới 0. Sau đó đền bù (`damages.js:240`) hoặc nhận điểm mã bill (`signup-codes.js:293`) gọi KHÔNG có `khongAm` → trừ nốt phần đã tha, có thể âm, với lời "Đền bù … trừ điểm phần trả vào tài khoản". Chủ quán trả lời C3 thì cần xét luôn đường này.
- **Q13 "áp mọi chỗ ra doanh thu".** `tongHop` vẫn lọc `status = 'completed'` cho làm tròn `lt_tong` / `lt_bot`, giảm đợt, giảm ship, `vi.chi` (`doiSoat.js:167, 193, 213, 222–223`). Đơn hoàn hết theo đường mới còn ở tiền bán ngày bán nhưng rời các dòng này. Có thể chấp nhận (đó là dòng thông tin, không phải doanh thu) — chủ quán nên biết.
- **Người xin không thấy kết quả.** `tomTat.ket_qua` chỉ có loại huỷ (`viec/duLieu.js:410–413`, tham số `HUY`). Kế hoạch mục 2 hứa "người xin thấy kết quả trên máy mình" + nút In phiếu chi. Phần máy chủ cho 2b chưa có; cùng ghi chú "duyệt chưa trả `hoan`" ở C1.
- **Lộ thông tin trong mục Việc.** "Đã xử lý hôm nay" của `hop()` (`viec/duLieu.js:392–395`) không lọc `CHON`. Quản lý không được chọn vẫn thấy yêu cầu hoàn (kể cả `du_lieu.tai_khoan` số TK khách) sau khi người khác duyệt / từ chối. Khuôn có từ LAM-LAI-1.
- **Không rút được yêu cầu.** Nhân viên không tự rút yêu cầu hoàn gửi nhầm. Đơn bị khoá (`DANG_CHO_DUYET`) tới khi được duyệt / từ chối, hoặc hết 240 phút.
- **Câu lồng theo từng đơn trong I8.** `bat_bien.js:172` thêm câu lồng theo `order_id` (3 lần mỗi đơn) vào I8, trái ghi chú DOI-SOAT-1 "không câu lồng theo order_id". Có chỉ mục `idx_hoan_tien_don` và `thu_DOISOATNHANH` xanh, nhưng chưa đo trên 20.000 đơn thật.
- **Đơn App đang làm.** `chanDon` không xét đơn App còn đang làm (`tien_trinh`). Hoàn hết khi đơn App đang pha thì đơn thành 'refunded' giữa chừng. Chưa đọc kỹ đường App.

---

### Trả lời 8 mục soát

1. **K3 — bài thử:**
   - Bằng chứng đỏ hợp lệ: `bang_chung_do.txt` ghi gốc eae3188 **9 đạt · 99 hỏng**, 6 ca không in vì khối sập.
   - 9 ca xanh trên gốc đều là tiền đề hoặc ca K5. Ba ca K5 có đột biến bắt trên code mới: H36d, H11f, Q13f.
   - Bài kiểm sự VẮNG mặt của hành vi sai (số tiền, điểm, `used_count`, mọi bảng sau xoá TK), không chỉ dò marker.
   - Ca xanh oan còn lại: H30a ở phần I8 với cách "vào tài khoản" (lỗi 1).
   - Mình chạy lại `node cong_cu/thu_HOANTIEN2.js` → **114 · 0**. Mình chạy `dot_bien.py VS-I1-NULL-CHO-QUA BV-NHAT-KY-HET-HAN` → đối chứng xanh 114 · 0, BẮT 2/2.
   - Đếm trong `dot_bien.py`: 99 đột biến (33 VS · 66 BV) — khớp hồ sơ.
2. **K4 — đường song song:**
   - Đường đưa đơn rời 'completed': 4 chỗ — huỷ / đơn thử `orders.js:2080`, xoá `:2259`, duyệt hoàn cũ `refunds.js:173`, hoàn hết mới `hoan/duLieu.js:132`. Cả 4 đóng yêu cầu chờ (`dongYeuCauHuy`).
   - Chỗ từ chối `pos_refund_requests` pending: 2 chỗ (`orders.js:2076`, `hoan/duLieu.js:118`) — đủ.
   - Câu đặt 'refunded': 2 chỗ, đều có `AND status='completed'` + kiểm `changes`.
   - Báo cáo doanh thu: `reports.js` đã đổi hết. `doiSoat.tongHop` còn 7 câu `completed` (xem Nghi ngờ).
   - Bảng chép SĐT / số TK: `pos_hoan_tien`, `pos_yeu_cau` đã ẩn danh. `pos_chong_trung` lưu thân dạng băm (`chongTrung.js:22`). `pos_order_log` không chứa số TK.
   - Còn hở: lỗi 1 (I8 với cách vào tài khoản), lỗi 2 (vị từ "có tài khoản"), lỗi 3 (Đối soát đếm hai lần).
3. **K5 — chặn nhầm:**
   - `DON_DA_HOAN_TIEN`: luồng hợp lệ (trả phần ví còn lại) vẫn đi được bằng Huỷ đơn — đúng Q1.
   - `KHONG_QUYEN_ANH`: người duyệt là nhân viên vẫn gắn được (H8e).
   - `DON_TRA_BANG_VI`: chỉ đổi lời báo.
   - Từ chối pending cũ: đúng, vì đường cũ đã bị chặn.
   - I1 coi NULL là lệch: mình đọc mọi bản `refunds.js` từ 59f6a538 — duyệt luôn ghi `processed_at`, nên dữ liệu cũ không đỏ oan (trừ dữ liệu sửa tay).
   - Ẩn `pos_yeu_cau` khi xoá TK: `json_replace` không tạo khoá thiếu, nên loại yêu cầu khác không bị ảnh hưởng.
   - Chặn oan thật: không thấy. Chiều ngược lại (cho qua sai) là lỗi 2.
4. **K1 — khẳng định không căn cứ:** "22 file +627/−91" khớp (`git diff --shortstat` có thêm `kiem_tra` = 23 / 628). Số đột biến và số ca khớp. Chú thích "require lười (vòng)" ở `hoan/duLieu.js:19` tạm đúng (vòng xảy ra lúc chạy). Không thấy khẳng định sai mới.
5. **Đường tiền:**
   - Máy chủ tự tính trần lúc xin (`:69`) và lúc duyệt (`:109`).
   - `so_tien`, `cach`, `tai_khoan`, `nguoi_duyet` đều được kiểm (`hoan/tinh.js:18–34`, `timNguoiDuyetChon`).
   - Mọi lệnh ghi trong MỘT giao dịch: câu chốt + sổ hoàn + ví + điểm + trạng thái + lượt mã + nhật ký. H19 chứng minh rollback.
   - Câu ghi có điều kiện + kiểm `changes`: `yeu_cau_id UNIQUE`, `anh IS NULL`, `status='completed'`.
   - Giờ đều qua `getNow`.
   - Vấn đề duy nhất: lỗi 2 (ví đích sai).
6. **P1:** `git diff --name-only eae3188 HEAD -- client ban_mau_pos` → 0 file. Không có dist cũ.
7. **Nghiệm thu:** xem dưới.
8. **Đơn giản:**
   - Gọn, dùng lại đúng các hàm có sẵn (`chiaHoan`, `ghiHoan`, `truDiemHoan`, `timNguoiDuyetChon`, `motLan`).
   - Rườm rà: cột chụp `pos_hoan_tien.nguoi_ban` không ai đọc — `/staff` JOIN đơn hiện tại. `SQL_HOAN_TRA` INNER JOIN nên phần chụp `ma_don` / `ngay_ban` chỉ dùng để hiện.
   - Quy tắc đối soát cho tiền mới: có `tongHop.hoan_tien` + I19 + I8. Chưa có bất biến nối khoản `vao_vi` với dòng ví — hồ sơ đã ghi Phát hiện.

---

### NGHIỆM THU: 22/24 mục máy chủ có bằng chứng

Có bằng chứng:
1. Xin → Cần duyệt: H1c, H1d
2. Duyệt PIN / mật khẩu: H5, H6c
3. Chọn người duyệt; quản lý khác không thấy, 403: H4a, H4c, H6a
4. Chủ quán thấy hết + làm thẳng: H4b, H6c, H6d
5. Két trừ lúc duyệt: H1f, H20b
6. Phiếu chi + IN LẠI · LẦN n (phần máy chủ): H9a–c
7. CK ghi số TK: H7a, H7b
8. Ảnh một lần + quyền Q10: H8a–e
9. Mọi bước có nhật ký: H29b, H18d
10. Điểm theo tỉ lệ: H10a, H10b, H12b
11. Điểm không âm: H11b, H11d
12. Một dòng lịch sử + gọi `diemTruKhiHoan`: H11b, `diemThat.js:139`
13. Trả lượt đúng mã theo id: H13b, H13c, H15, D2e (P26c)
14. Một lần / chỉ khi hoàn hết: H14a–c
15. Một giao dịch: H19
16. Chặn đua: H16, H17, H18, H18b–d
17. Đối soát ngày: H20a, H1f
18. LAM-TRON: H21a–d
19. 3 cách / "vào tài khoản": H7d–f
20. App KH `hoan_ngoai` v60: H31
21. Q13 `/daily`, `/sales`, `/staff`, `soSach`, top món / sản phẩm / chiết khấu: Q13a–g
22. Đồng bộ đường ra tiền: H22b, H23, H24, H24b, H25, H32, H33a–c, H35, H36a–e; K5 huỷ cũ qua `npm test` 232 · 0

Thiếu / chưa đủ:
- **Q9 I8** — đỏ oan với cách "vào tài khoản" (lỗi 1).
- **"Đột biến VS- + BV- mỗi vế chặn"** — còn 5 vế không có tên (lỗi 5).

Thuộc 2b — chưa làm, đúng dự kiến:
- Hộp Hoàn tiền ở chi tiết đơn
- Thẻ Cần duyệt loại `hoan_tien` + kết quả cho người xin (máy chủ cũng chưa trả `ket_qua` cho loại này)
- In phiếu chi 80 mm trên trình duyệt
- Nút gắn / xem ảnh biên lai
- Dòng hoàn trên màn Đối soát
- Ba dòng Tiền bán · Hoàn trả · Doanh thu thuần ở Báo cáo / Hôm nay
- `ban_mau_pos/` + `chay_thu.sh`
- Build `client/dist`
- Ca G1

---

### CHƯA SOÁT ĐƯỢC

- `npm test -- --day-du` (so dist + giả lập quầy): mình chỉ chạy `npm test` (232 · 0).
- `node tu_chay/cong.js chay`.
- Chỉ chạy 2/99 đột biến, chưa chạy toàn bộ `dot_bien.py`.
- Chưa tự dựng cây gốc eae3188 để chạy lại bằng chứng đỏ — chỉ đọc `bang_chung_do.txt`.
- Hai người duyệt cùng lúc trên Turso thật.
- Chưa dựng ca chạy thật cho lỗi 1 và lỗi 2 — hai lỗi kết luận từ đọc code, có file:dòng ở trên.
- Chưa soát sâu phép tính I8 ngoài nhánh hoàn có duyệt.
- Không có dữ liệu production để kiểm `processed_at` của đơn 'refunded' cũ.

---

### BÀI HỌC

- **KHOÁ:** mỗi luật "không âm / nới" ở hàm ghi phải có ca bất biến cho TỪNG cách gọi hàm đó. Ở đây `khongAm` áp cho 3 cách nhưng I8 chỉ nới 2 → cần ca "vào tài khoản + khách thiếu điểm → I8 không lệch".
- **KHOÁ:** vị từ "khách có tài khoản" phải là MỘT hàm trong `utils/` loại cả SĐT `XOA-`, dùng chung cho `hoanVi`, `cachCua` / `xin` / `thucHien`. Kèm ca: xoá TK rồi hoàn đơn cũ → không có "Vào tài khoản".
- **KHOÁ (máy đếm được):** mỗi `return loi(` trong hàm chặn mới phải có tên đột biến trong `dot_bien.py`. Nhắc lại từ vòng 1 vì vẫn chưa đủ.
- **NGUYÊN TẮC (KHUON_LOI K4/K7):** biến một câu UPDATE nguyên khối thành "đọc → ghi nhật ký → UPDATE" thì phải giữ tính nguyên khối: cùng giao dịch, và chỉ ghi nhật ký cho dòng mà UPDATE thật sự đổi. Câu lọc báo cáo theo trạng thái đơn LÚC XEM sẽ kéo khoản cũ sang dòng khác khi đơn đổi trạng thái sau đó.

Ghi chú cho phiên chính: bộ nhớ dự án trống, mình không dùng gì từ bộ nhớ; không có điều mới cần lưu. Không sửa file nào trong kho, không commit.

## Soát độc lập — vòng 3 (17.12, /ra-soat, HEAD ca1efc25 — vòng cuối)
Báo cáo nguyên văn của agent soát (tiêu đề trong báo cáo hạ xuống ###):

**KHÔNG ĐẠT**

Tóm tắt: cả 7 lỗi vòng 2 và C2 đã được sửa thật trong code (mình đọc từng chỗ). Mình chạy bài `node cong_cu/thu_HOANTIEN2.js` trên HEAD ca1efc25 và được **132 đạt · 0 hỏng**. Nhưng phần vá "Đã xử lý hôm nay" mới che được một nửa. Khi chủ quán tự làm thẳng một khoản hoàn chuyển khoản, **mọi quản lý vẫn thấy số tài khoản của khách**. Lỗi này là lộ thông tin nên mình xếp NẶNG; vá chỉ cần một dòng. Còn 3 lỗi nhẹ.

---

### Kiểm lại 7 lỗi vòng 2 và C2 bằng code thật

| Lỗi | Đã sửa? | Bằng chứng |
|---|---|---|
| 1 · I8 đỏ oan khi hoàn "vào tài khoản" | Có | `cong_cu/gia_lap/bat_bien.js:172–176`: gộp sổ hoàn một lần rồi JOIN; `hoan_duyet` gồm cả `vao_vi`. Dung sai ở `:234–238`. Ca H11g, H11h, H11i (ca phải lệch). Đột biến BV-I8-VAO-VI, VS-I8-NOI-HET. |
| 2 · Hoàn vào ví khách đã xoá tài khoản | Có | `server/utils/helpers.js:242–243` là một vị từ `coTaiKhoan`. `server/hoan/duLieu.js:49` (`cachCua`), `:70` (lúc xin), `:113` (lúc duyệt) cùng dùng. `server/viec/duLieu.js:34`: `VAO_VI_KHONG_DUOC` nằm trong `HOAN_DA_DOI`. Ca H33d, H33e. |
| 3 · Đối soát đếm hai lần | Có | `server/utils/doiSoat.js:174–177` trừ khoản `vao_vi` của đơn đã huỷ. Mảng tham số `:188` có 12 giá trị, khớp 12 dấu `?`. Ca H22d. |
| 4 · Nhật ký ghi trùng / lỗi 500 | Có | `server/viec/duLieu.js:70–79` (`roiChoHoan`): đổi từng dòng có điều kiện, chỉ ghi nhật ký khi `changes = 1`. Ngoài giao dịch thì `ghiNhatKy` không truyền `tx`, nên lỗi chỉ ghi log (`server/utils/nhatKyDon.js:21–26`). Ca H38a–c. |
| 5 · Vế chặn chưa có đột biến | Có | `viec/HOAN-TIEN-2/dot_bien.py:186–198`: BV-CHAN-TRANG-THAI, BV-CHAN-NO, BV-CHAN-GIAO, BV-VAO-VI-LUC-DUYET, BV-DOI-REFUNDED-CHANGES, mỗi cái có cặp VS-. |
| 6 · Thiếu dòng `cong.js chay` | **Chưa** | Mục `## Kiểm` (`trang_thai.md:84–96`) vẫn không có dòng `node tu_chay/cong.js chay`. Hồ sơ hẹn ghi ở bước 11.4. |
| 7 · Đua hai yêu cầu dùng `Promise.all` | Đã ghi lý do | `trang_thai.md:77–79`. H38a đã móc tất định (`thu_HOANTIEN2.js` khối H38, biến `chen`). |
| C2 · Quyền "Duyệt hoàn tiền" | Có | `server/middleware/auth.js:100–105` (`coQuyen`, `checkPermission` cũng gọi). `server/viec/duLieu.js:259–264` (`QUYEN_LOAI`, `coQuyenLoai`, `duocDuyetLoai`), `:45` (danh sách người duyệt), `:250–253` (cổng duyệt). `orders.js:1929` (`coQuyenHuy`). Ca H37a–e. Lời báo lỗi của loại huỷ giữ nguyên chữ "Huỷ đơn". |

---

### LỖI TÌM ĐƯỢC

**1. Chủ quán làm thẳng hoàn chuyển khoản → mọi quản lý thấy số tài khoản khách — K4 + K1 — NẶNG (lộ thông tin)**
- Chỗ: `server/hoan/duLieu.js:77, 87` cùng `server/viec/duLieu.js:26, 408`.
- Khi chủ quán làm thẳng, `chon = null`, nên cột `nguoi_duyet_chon` được ghi NULL (`:77`, `:87`).
- Vị từ `CHON` (`viec/duLieu.js:26`) có vế `nguoi_duyet_chon IS NULL` = "ai cũng thấy". Danh sách "Đã xử lý hôm nay" (`:408`) lọc yêu cầu hoàn bằng đúng `CHON`.
- Yêu cầu làm thẳng có `ly_do_ma = 'hoan_tien'`, không phải `'chu_in_thang'`, nên không bị loại. Cột `COT` (`:23–24`) có `du_lieu`, mà `du_lieu` chứa `tai_khoan` (`hoan/duLieu.js:84`).
- Hệ quả: mọi quản lý mở Cần duyệt đều thấy số tài khoản khách của các khoản chủ quán hoàn chuyển khoản trong ngày.
- Hồ sơ ghi "chỉ người được chọn + chủ quán thấy" (`trang_thai.md:80–82`, commit 5ef4b423) là quá rộng so với code. H37f chỉ thử nhánh có người được chọn.
- Đã gặp vòng trước: soát vòng 2 nêu lỗ này ở dạng nghi ngờ; vòng sửa 2 mới bịt nhánh có người được chọn.
- Cách vá gọn nhất: khi `lamThang` thì ghi `nguoi_duyet_chon = user.username` (chủ quán). Thêm ca "chủ quán làm thẳng CK → ql2 không thấy số TK" và đột biến tương ứng.
- Mình không chạy được ca này (xem CHƯA SOÁT); kết luận rút từ đọc code tại các dòng trên.

**2. Neo đột biến của việc cũ bị trôi mà hồ sơ không ghi đủ — K4 (TU-CHAY-5) + K1 — NHẸ**
- Đo bằng cách đếm chuỗi neo trên cây 325f4f88 và trên HEAD. Vòng sửa 2 làm mất 4 neo (có 1 lần trên 325f4f88, 0 lần trên HEAD):
  - HUY-LIEN-2 `BV-MOT-VI-TU-KIEM` (`dot_bien.py:140`)
  - HUY-LIEN-2 `VS-QUYEN-LOAI-BO-HUY` (`:143`)
  - HUY-LIEN-2 `BV-GHI-HHL-DIEU-KIEN` (`:147`)
  - LAM-LAI-1 `BV-nguoi-duyet-cai-dat` (`viec/LAM-LAI-1/dot_bien.py:75`)
- `## Phát hiện` (`trang_thai.md` dòng "(vòng sửa 2) Neo đột biến…") chỉ ghi `VS-QUYEN-LOAI-BO-HUY`. Ba neo còn lại không có trong hồ sơ.

**3. Mỗi quản lý một câu đọc quyền, chạy trong giao dịch ghi — tối ưu (LUAT §1.3) — NHẸ**
- Chỗ: `server/viec/duLieu.js:40–46`.
- `nguoiDuyetChon` gọi `coQuyen` một lần cho từng quản lý, mỗi lần là một câu đọc. Hàm này chạy trong giao dịch ghi của `xin` (`hoan/duLieu.js:77`). Trên Turso mỗi câu là một lượt đi về qua mạng.
- Quyền chỉ phụ thuộc vai trò, nên một câu cho vai trò `manager` là đủ, rồi lọc danh sách theo vai trò.

**4. Thân hàm lặp chữ và tham số rườm rà — đơn giản — NHẸ**
- `dongYeuCauHuy` (`server/viec/duLieu.js:346–351`) viết câu SET "het_hieu_luc …" hai lần.
- `roiChoHoan` (`:70`) nhận 8 tham số theo vị trí, rồi nơi gọi chạy lại câu UPDATE chung.
- Gọn hơn: `roiChoHoan` nhận một đối tượng `{ dk, thamSo, dat, datThamSo, viec, nguoi, ngoaiGd }`; nơi gọi giữ một hằng `dat` dùng chung.

---

### NGHI NGỜ

- **Ảnh biên lai CK ai cũng xem được.** `server/hoan/duong.js:85–90` (`GET /:id/anh`) không kiểm người xem. Mọi nhân viên đã đăng nhập, dò id tăng dần, đều xem được ảnh biên lai. Ảnh này thường có số tài khoản và tên khách. Đây là đường song song với nguyên tắc vòng sửa 2 vừa đặt ("số TK chỉ người được chọn + chủ quán thấy"). Q10 (`ke_hoach.md:251`) chỉ nói ai gắn ảnh, không nói ai xem. Chủ quán cần quyết; đề xuất dùng cùng vị từ `QUYEN_ANH` của lúc gắn ảnh.
- **Có bản thứ ba của vị từ quyền.** `server/nd/cauNoi.js:17` là một bản `coQuyen` riêng, có từ trước việc này và ngoài phiếu. Câu "MỘT vị từ" trong hồ sơ đúng trong POS, nhưng hệ `nd` có bản riêng. Nên ghi Phát hiện.
- **Mô tả quyền chưa theo kịp phạm vi mới.** `server/utils/danhSachQuyen.js:16` mô tả `approve_refund` là "Đơn hàng › Hoàn tiền: duyệt / từ chối yêu cầu hoàn". Nay quyền này còn quyết luôn duyệt hoàn ở Việc › Cần duyệt. Màn phân quyền của chủ quán không cho biết điều đó.
- **Bằng chứng chạy trên HEAD còn chờ.** `npm test -- --day-du`, bộ 126 đột biến và `cong.js chay` chưa có kết quả trên HEAD (đang chạy nền theo lời phiên chính). Ca K5 "huỷ đơn như cũ" dựa vào `npm test`.

---

### Trả lời 8 mục soát

1. **K3 — bài thử:**
   - Bằng chứng đỏ hợp lệ (`viec/HOAN-TIEN-2/bang_chung_do.txt`): gốc 10 đạt · 107 hỏng; bản 325f4f88 được 118 · 14, gồm H38a "2 dòng hết hạn", H33e "ví XOA- 5000", H37f.
   - Bài kiểm sự VẮNG mặt của hành vi sai (số dòng nhật ký, ví XOA- bằng 0, chuỗi số TK không có trong hộp của ql2, I8 không báo), không dò marker.
   - Mỗi ca mới có đột biến tên riêng (`dot_bien.py:160–198`).
   - Ca xanh oan còn lại: H37f, vì không phủ nhánh chủ quán làm thẳng (lỗi 1).
   - Mình chạy lại bài trên HEAD: 132 · 0.
2. **K4 — đường song song:**
   - Vị từ "có tài khoản": 3 chỗ trong `server/hoan/` đều gọi `cachCua` (`:57`, `:70`, `:113`). `orders.js` `hoanVi` và `giaoHang.js:449` (`cachHuyDon`) còn dùng `!order.customer_phone`, đã ghi Phát hiện. Riêng `cachHuyDon` chưa được ghi đích danh.
   - Quyền duyệt loại: 5 chỗ (danh sách, thẻ, chuông, cổng duyệt, cổng từ chối) đều qua `duocDuyetLoai` / `kiemDuyet`. Thông báo đẩy đi qua `tomTat` (`thong_bao_nv/duong.js:88`).
   - Câu đọc `pos_yeu_cau` có số TK: `hop` có 2 câu; câu chờ đã lọc `CHON`, câu "Đã xử lý" còn hở ở lỗi 1. `tomTat.de_biet` chỉ chủ quán. Ngoài `viec/` không có câu nào khác lộ `du_lieu` (đã grep `FROM pos_yeu_cau` trong `server/`).
3. **K5 — chặn nhầm:**
   - C2: dữ liệu gốc có dòng `manager` / `approve_refund` = 1 (`server/database.js:1103`), nên quản lý vẫn nằm trong danh sách như cũ (H37e).
   - Chủ quán luôn duyệt được (H37d).
   - `VAO_VI_KHONG_DUOC` không chặn tiền mặt / CK của đơn XOA- (H33d: vẫn có cách tiền mặt).
   - Lọc "Đã xử lý" chỉ áp cho loại hoàn tiền; các loại khác giữ nguyên.
   - Không thấy chặn oan.
4. **K1:** câu trong `trang_thai.md:80–82` (chỉ người được chọn + chủ quán thấy) sai cho đường chủ quán làm thẳng. Danh sách neo trôi thiếu 3 tên (lỗi 2). Các số 132 · 0 và 126 đột biến khớp với đếm của mình.
5. **Đường tiền:** vòng sửa 2 không đổi phép tính tiền. Trần vẫn tự tính trong giao dịch (`hoan/duLieu.js:111–112`). Ví đích được chặn thêm (`:113`). Không có trường tiền nào lấy từ máy quầy.
6. **P1:** `git diff --name-only eae3188 HEAD -- client ban_mau_pos` ra 0 file.
7. **Nghiệm thu:** xem dòng NGHIỆM THU bên dưới.
8. **Đơn giản:** lỗi 3 và 4. Tiền mới đều có đối soát: `tongHop.hoan_tien`, két (`doiSoat.js:151–152`), I19, I8. Bất biến I23 (khoản `vao_vi` khớp dòng ví) vẫn để việc sau, đã ghi Phát hiện.

---

LỖI TÌM ĐƯỢC:
- `server/hoan/duLieu.js:77,87` + `server/viec/duLieu.js:26,408` — chủ quán làm thẳng hoàn CK → `nguoi_duyet_chon` NULL → `CHON` cho mọi quản lý thấy `du_lieu.tai_khoan` ở "Đã xử lý hôm nay"; H37f không phủ — K4 + K1 — **NẶNG** (lộ thông tin)
- `viec/HUY-LIEN-2/dot_bien.py:140,147` + `viec/LAM-LAI-1/dot_bien.py:75` — 3 neo đột biến việc cũ trôi vì vòng sửa 2, không ghi Phát hiện (chỉ ghi `VS-QUYEN-LOAI-BO-HUY`) — K4 (TU-CHAY-5) — NHẸ
- `server/viec/duLieu.js:40–46` — mỗi quản lý một câu đọc quyền, trong giao dịch ghi (`xin`) — tối ưu — NHẸ
- `server/viec/duLieu.js:70, 346–351` — `roiChoHoan` 8 tham số vị trí; `dongYeuCauHuy` lặp câu SET hai lần — đơn giản — NHẸ
- `viec/HOAN-TIEN-2/trang_thai.md:84–96` — vẫn thiếu dòng `node tu_chay/cong.js chay` (lỗi 6 vòng 2 mới hẹn, chưa làm) — K6 — NHẸ

NGHI NGỜ:
- `server/hoan/duong.js:85–90` — ảnh biên lai CK: mọi nhân viên xem được theo id (thường có số TK + tên khách). Q10 chưa nói ai được xem; chủ quán cần quyết.
- `server/nd/cauNoi.js:17` — bản `coQuyen` thứ ba (có từ trước, ngoài phiếu).
- `server/utils/danhSachQuyen.js:16` — mô tả quyền `approve_refund` chưa nói quyền này nay quyết cả duyệt hoàn ở Việc.
- `npm test --day-du`, 126 đột biến, `cong.js chay` trên HEAD chưa có kết quả.

NGHIỆM THU: 24/25 mục máy chủ (2a) có bằng chứng · mục thiếu: "K5 huỷ đơn như cũ" chỉ có H14b, H22b; bằng chứng toàn bộ (`npm test --day-du` trên HEAD) chưa ghi.
- Có ca thử: xin → Cần duyệt (H1c, H1d) · PIN / mật khẩu (H5, H6c) · chọn người duyệt, 403 (H4a, H4c, H6a, H37f) · chủ quán thấy hết + làm thẳng (H4b, H4d, H6d) · két (H1f, H20b) · phiếu chi + "IN LẠI · LẦN n" (H9a–c) · số TK CK (H7a, H7b) · ảnh (H8a–e) · nhật ký (H29b, H18d, H38a–c) · điểm theo tỉ lệ (H10a, H10b, H12b) · không âm (H11b, H11d, H11g, H11h) · một dòng lịch sử điểm (H11c, H11e) · mã đúng id (H13b, H13c, H15) · một lần / chỉ khi hoàn hết (H14a–c) · một giao dịch (H19, H19b) · đua (H16, H17, H18, H18b–d, H38a) · Đối soát (H20a, H22d) · LAM-TRON (H21a–d) · 3 cách (H7d–f, H33d, H33e) · App KH (H31) · Q13 (Q13a–g) · đồng bộ đường ra tiền (H22b, H23–H25, H32, H33a–c, H35, H36a–e) · I8 / I19 / I1 (H30a, H30c, H30d, H11i) · C2 (H37a–e) · đột biến mỗi vế (`dot_bien.py`).
- Phần 2b (giao diện, `dist`, bản mẫu) đã tách phiếu theo C1, không tính.
- Vì còn lỗi 1 NẶNG nên kết luận chung vẫn KHÔNG ĐẠT.

CHƯA SOÁT ĐƯỢC:
- Không dựng được ca chạy thật cho lỗi 1. Mình chép bài thử ra thư mục nháp và thêm một ca (chủ quán làm thẳng CK, ql2 mở hộp). Người gác chặn chạy file đó vì trong file có chữ "SECRET" (dòng `process.env.JWT_SECRET` đặt khoá thử). Mình không tìm cách lách. Lỗi 1 kết luận từ đọc code tại các dòng đã dẫn.
- Không chạy `npm test`, `dot_bien.py`, `cong.js` (theo dặn — đang chạy nền).
- Không tự dựng lại cây gốc eae3188; chỉ đọc `bang_chung_do.txt`.
- Chưa có soát bảo mật riêng (phiếu ghi "Soát bảo mật: có"; mục A20 của cổng còn chờ).
- Hai người duyệt cùng lúc trên Turso thật.

BÀI HỌC:
- **KHOÁ:** mọi phép lọc "ai được thấy" dùng `CHON` phải có ca cho dòng có `nguoi_duyet_chon` NULL (đường làm thẳng). Hoặc đổi cho đường làm thẳng không bao giờ ghi NULL (ghi tên người làm).
- **KHOÁ (máy đếm được):** cổng chạy `kiem_neo` của MỌI `viec/*/dot_bien.py` trên các file PR sửa; neo trôi mà không có tên trong `## Phát hiện` thì ĐỎ. Vòng này 3/4 neo trôi lọt hồ sơ.
- **NGUYÊN TẮC (KHUON_LOI K4):** dùng lại một vị từ có sẵn để vá lỗ bảo mật thì đọc lại MỌI vế của nó. `CHON` có vế "NULL = ai cũng thấy", hợp với LAM-LAI-1 nhưng mở lại đúng lỗ vừa vá. Vá "ai thấy số TK" thì rà MỌI chỗ ra số TK, kể cả ảnh biên lai.

(Ghi chú cuối báo cáo: agent không dùng bộ nhớ, không sửa file trong kho, không commit; file nháp của agent ở thư mục nháp phiên.)

## Câu hỏi
(Q1–Q13 của `ke_hoach.md` chủ quán đã trả lời 17.12 — không hỏi lại.)
**C4, C5 — ĐÃ TRẢ LỜI (chat POS 17.12 19:40, phiếu 9afefe0b): ĐỒNG Ý cả hai — đã làm ở vòng sửa 4 (xem `## Tiến độ`). Câu hỏi gốc giữ dưới.**
- **C4 · Lỗi lộ số tài khoản khách (NẶNG, soát vòng 3 lỗi 1) — cho máy làm vòng sửa 4 không?** Chủ quán tự làm thẳng một khoản hoàn chuyển khoản →
  yêu cầu ghi "không chọn ai duyệt" → MỌI quản lý mở Việc › Cần duyệt › "Đã xử lý hôm nay" đều thấy số tài khoản khách của khoản đó.
  Đề xuất: **cho làm vòng sửa 4 trong phiếu này**, gồm:
  (a) lỗi nặng: chủ quán làm thẳng thì ghi người duyệt = chính chủ quán (không để trống) → chỉ chủ quán thấy; ca thử mới (chủ quán làm thẳng CK → quản
  lý khác không thấy, không lộ số TK) + đột biến BV- / VS-;
  (b) 4 lỗi nhẹ của vòng 3: ghi đủ 4 neo đột biến việc cũ bị trôi vào `## Phát hiện`; danh sách người duyệt đọc quyền MỘT lần cho cả vai trò; gọn
  `roiChoHoan` / `dongYeuCauHuy` (bỏ phần thừa làm đột biến BV-DONG-YEU-CAU-HOAN sống); chạy `cong.js chay`;
  rồi soát bảo mật (bước 8b) và báo cáo 7 mục. Nếu chủ quán muốn chat soát thay thì ghi rõ.
- **C5 · Ai được xem ảnh biên lai chuyển khoản?** (soát vòng 3, nghi ngờ) Hôm nay mọi nhân viên đã đăng nhập xem được ảnh biên lai theo mã số
  (`GET /api/pos/hoan/:id/anh`) — ảnh thường có số tài khoản và tên khách. Q10 chỉ chốt ai được GẮN ảnh. Đề xuất: **người xem = cùng nhóm người được gắn
  ảnh** (người duyệt khoản đó + chủ quán, vị từ `QUYEN_ANH` có sẵn) — làm cùng vòng sửa 4 nếu C4 đồng ý.

**C1–C3 ĐÃ TRẢ LỜI (chat POS, 17.12 — chat ghi phiếu sau, máy không sửa phiếu):**
- C1 — đồng ý: phiếu này = 2a (máy chủ + bất biến), gộp trước; chat mở phiếu `HOAN-TIEN-2b` (bản mẫu + màn quầy + in phiếu chi; duyệt chung
  trả `hoan`) ngay sau khi 2a gộp.
- C2 — CÓ: người không có quyền `approve_refund` không hiện trong danh sách người duyệt hoàn tiền và không duyệt được (một vị từ dùng chung cho
  danh sách + cổng duyệt; chủ quán luôn được); thêm ca thử + đột biến. → làm ở vòng sửa 2.
- C3 — giữ như đề xuất (cộng dồn theo tỉ lệ đã hoàn, không bao giờ âm).

Câu hỏi gốc (giữ để đối chiếu):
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
- (soát vòng 2) `server/routes/orders.js` `hoanVi` (huỷ đơn): điều kiện "đơn có SĐT" (`order.customer_phone`) coi khoá `XOA-<id>` là có tài khoản →
  huỷ đơn của khách đã xoá tài khoản trả phần tiền vào ví ẩn danh (không ai dùng được). Có từ trước HOAN-TIEN-2, cùng lỗ vòng sửa 2 đã bịt cho đường hoàn
  mới. Ngoài phiếu (Cấm đổi luật huỷ) — đề xuất việc sau: `hoanVi` gọi `coTaiKhoan` (`server/utils/helpers.js`), khách đã xoá → nhánh "hoàn ngoài máy".
- (soát vòng 2, nghi ngờ — gắn với C3) Điểm "tha" khi hoàn (khách thiếu điểm, trừ tới 0) có thể bị đòi lại qua đường khác: đền bù (`damages.js`) và
  nhận điểm mã bill (`signup-codes.js`) gọi `truDiemHoan` KHÔNG có `khongAm` → trừ nốt phần đã tha, có thể âm. C3 chủ quán chốt "cộng dồn, không bao giờ
  âm" cho đường hoàn; hai đường cũ giữ luật cũ (ca K5 H11f). Đề xuất chủ quán xét cùng lúc ở việc sau.
- (soát vòng 2, nghi ngờ) `doiSoat.tongHop` còn lọc `status = 'completed'` cho làm tròn, giảm đợt, giảm ship, `vi.chi` — đơn hoàn hết theo đường mới
  rời các dòng thông tin này (tiền bán vẫn ở ngày bán theo Q13). Dòng thông tin, không phải doanh thu / két. Ghi để chủ quán biết.
- (soát vòng 2, nghi ngờ) Hộp Cần duyệt "Đã xử lý hôm nay" (`server/viec/duLieu.js` `hop`) không lọc `CHON` — quản lý không được chọn vẫn thấy yêu cầu
  hoàn đã xử lý (kể cả `du_lieu.tai_khoan` số TK khách). Khuôn có từ LAM-LAI-1. → ĐÃ SỬA ở vòng sửa 2 (lộ thông tin khách = việc bảo mật trong
  `server/**`): yêu cầu hoàn đã xử lý lọc bằng cùng `CHON`; yêu cầu huỷ giữ như cũ. Ca H37f, đột biến BV-DA-XU-LY-CHON / VS-DA-XU-LY-SAI-LOAI.
- (soát vòng 2, nghi ngờ) Nhân viên không tự rút yêu cầu hoàn gửi nhầm (đơn khoá `DANG_CHO_DUYET` tới khi duyệt / từ chối / hết 240 phút). Đề xuất 2b.
- (soát vòng 2, nghi ngờ) `chanDon` không xét đơn App còn đang làm (`tien_trinh`). Chưa đọc kỹ đường App — đề xuất việc sau.
- (vòng sửa 2) Neo đột biến của việc CŨ trôi thêm: HUY-LIEN-2 `VS-QUYEN-LOAI-BO-HUY` (dòng `coQuyenLoai` viết lại thành bảng `QUYEN_LOAI`).
  Soát vòng 3 đếm thêm 3 neo trôi chưa ghi: HUY-LIEN-2 `BV-MOT-VI-TU-KIEM`, `BV-GHI-HHL-DIEU-KIEN`; LAM-LAI-1 `BV-nguoi-duyet-cai-dat`.
  **Vòng sửa 4 — máy tự đếm lại** (chuỗi trong `viec/*/dot_bien.py` có ở bản eae3188 của file nhánh sửa mà HEAD không còn; bỏ các chuỗi là phần THAY
  của đột biến, vd `'return true;'`). Đủ danh sách neo của việc cũ bị nhánh này làm trôi (dòng = dòng trong `dot_bien.py` của việc đó):
  HUY-LIEN-2 :68 (`doiSoat` tham số), :140 (`BV-MOT-VI-TU-KIEM`), :143 (`VS-QUYEN-LOAI-BO-HUY`), :146 (`VS-DONG-YEU-CAU-DE-DA-DUYET` — câu chung của
  `dongYeuCauHuy`), :147 (`BV-GHI-HHL-DIEU-KIEN`) · LAM-LAI-1 :75 (`nguoiDuyetChon` lọc) · LAM-TRON-1 :62 (`VS-HOAN-GOM-LE-VI` — `tienMatHoan` dời sang
  `tienDaTra.js`) · NAP-1 :113 (`diemThat`), :120, :126 (`hoaDon.js` câu điểm hoàn), :153 (`reports.js`) · VOUCHER-2 :151 · KENH-1 :84 · XOA-TK-1 :105
  (`pos_gift_card` dòng `CHU_TU_DO`) · P26b :136 (I1 `luc_hoan` trong `bat_bien.js`). Cách đếm theo chuỗi, không theo file đích của đột biến (VOUCHER-2 :151
  đích `doiSoat.js`, chuỗi mất ở `reports.js`) — có thể sót / lệch file; HUY-1, NHU-CAU-1 (ghi ở trên) cách này không thấy (chuỗi ngắn hoặc khác file) —
  chưa đọc kỹ. Không phải lỗi code; đề xuất KHOÁ ở `## Bài học`.
- (soát bảo mật, ghi chú dưới ngưỡng) C5: máy viết đề xuất "người xem = người duyệt khoản đó + chủ quán, vị từ `QUYEN_ANH` có sẵn" — nhưng `QUYEN_ANH`
  (`server/hoan/duLieu.js`) là MỌI quản lý + chủ quán + người duyệt khoản (Q10). Chat chốt "người xem = người được gắn ảnh … vị từ QUYEN_ANH" → máy làm
  ĐÚNG vị từ đó (một vị từ cho gắn + xem): mọi quản lý xem được ảnh, nhân viên chỉ khi là người duyệt khoản. Nếu chủ quán muốn hẹp hơn (chỉ người duyệt
  khoản + chủ quán) thì phải đổi Q10 cho cả gắn lẫn xem — báo chat.
- Ngân sách: phiếu ghi ~1.000 dòng (vượt 1.500 → chia). Đo `git diff --shortstat eae3188 HEAD`: mã máy chủ + bất biến + hợp đồng 701+ / 131−; bài thử 983+
  (thu_HOANTIEN2 134 ca + 3 bài cũ). Tổng thêm ~1.680 > 1.500 — đã chia theo C1 (2a / 2b); phần vượt chủ yếu là bài thử của 3 vòng soát.
- (soát vòng 3, nghi ngờ) `server/routes/giaoHang.js` `cachHuyDon` còn xét "có tài khoản" bằng `!order.customer_phone` (cùng lỗ `hoanVi` ở trên). Ngoài phiếu.
- (soát vòng 3, nghi ngờ) `server/nd/cauNoi.js` có bản `coQuyen` riêng (có từ trước, ngoài phiếu); `server/utils/danhSachQuyen.js` mô tả `approve_refund` chưa
  nói quyền này nay quyết cả duyệt hoàn ở Việc › Cần duyệt (màn phân quyền của chủ quán).
- (soát vòng 1, nghi ngờ) I8 chấp nhận khoảng điểm trên đơn có khoản hoàn (dung sai làm tròn qua nhiều lần hoàn) — lỗi trừ thiếu NHỎ trong khoảng đó
  I8 không bắt; phần trừ điểm có ca riêng H10a–b, H11b–d, H12b (số tính tay).

## Soát bảo mật
`/soat-bao-mat` (bước 8b, 17.12, HEAD f1bcccd3 — sau vòng sửa 4; diff thật của việc `eae3188..HEAD`, 29 file mã + hồ sơ). Một subagent độc lập chỉ đọc tìm
lỗ hổng (lời nhắc tiếng Anh nguyên văn + "Tiền lệ của kho này"). **Trước lọc: 0 lỗ hổng · sau lọc: 0** — bước 2 không tìm được gì đạt ngưỡng nên không
cần bước 3 (lọc báo nhầm). Báo cáo nguyên văn (tiêu đề hạ một bậc):

### Soát bảo mật HOAN-TIEN-2 (eae3188..f1bcccd3): không tìm thấy lỗ hổng nào đạt ngưỡng

Mình không thấy lỗ hổng nào ở mức HIGH hoặc MEDIUM mà mình tin trên 0,8 là khai thác được trong phần thay đổi thật của việc này. Mình chỉ đọc code, không chạy bài thử nào.

#### Những gì đã đọc và vì sao không thành lỗi

**Đường mới `/api/pos/hoan`** (`server/hoan/duong.js`, `duLieu.js`, `tinh.js`)
- **Cổng vào:** `router.use(authenticate, checkRole('owner','manager','staff'))` chặn ở đầu mọi route.
- **Số tiền:** máy khách gửi lên chỉ được kiểm hình thức (`kiemThan`: số nguyên an toàn, lớn hơn 0). Máy chủ tự tính trần bằng `tranHoan`, ở cả lúc xin và lúc duyệt (`thucHien`). Trần là phần nhỏ hơn giữa:
  - số khách còn được nhận, qua `chiaHoan` → `soTienHoan`;
  - tiền mặt + chuyển khoản trừ đi các khoản đã hoàn.

  Lúc duyệt, `so_tien` đọc lại từ `du_lieu` mà máy chủ đã ghi, không lấy từ thân yêu cầu.
- **Chủ quán làm thẳng:** bắt buộc `role === 'owner'` và qua `xacNhanNguoiDuyet` → `kiemPinChuQuan`, có bộ đếm sai sẵn có. Tra mã lượt bấm bằng `daGhi` diễn ra trước PIN, nhưng khoá theo `nguoi` = username của chính chủ quán, nên người khác không phát lại được kết quả.
- **Ảnh biên lai:**
  - Gắn ảnh và xem ảnh dùng chung một vị từ `duocAnh`: quản lý, chủ quán, hoặc `h.nguoi` là người duyệt (đúng quyết định Q10/C5).
  - Kiểu ảnh lấy từ byte đầu (`loaiAnh`), không theo Content-Type khai báo, nên URL `data:` trả ra không mở đường XSS.
- **Phiếu chi** (`POST /:id/in`) và **`GET /don/:id`:** không trả số tài khoản. `GET /don/:id` chỉ trả danh sách khoản đã hoàn (không cột `tai_khoan`) và danh sách người duyệt.

**Đường duyệt qua mục Việc** (`server/viec/duLieu.js`)
- `kiemDuyet` và `chot` kiểm đủ các vế:
  - người xin không tự duyệt (`nguoi_xin <> ?`);
  - chỉ người được chọn hoặc chủ quán (`CHON`);
  - Cài đặt việc (`duocDuyet`);
  - quyền `approve_refund` qua `coQuyen`.
- Route duyệt còn đòi mật khẩu (quản lý) hoặc PIN (chủ quán).
- `xinViec` không nhận loại `hoan_tien`, vì loại này không nằm trong `LOAI_LAM`. Không có đường tắt.
- Mọi chỗ gọi `duocDuyetLoai` / `coQuyenLoai` đều có `await` (dòng 45, 250, 402, 437), nên không có lỗi "Promise luôn truthy".
- **Lộ số tài khoản trong Cần duyệt:**
  - Thẻ đang chờ và "Đã xử lý hôm nay" của loại hoàn tiền đều lọc bằng `CHON`.
  - Chủ quán làm thẳng thì `nguoi_duyet_chon` = chủ quán.
  - Khối "để biết" trong `tomTat` chỉ chủ quán nhận.
  - Thông báo đẩy cho nhân viên (`thong_bao_nv`) chỉ gửi `id` và `loai`.
  - Nhật ký đơn không chép `tai_khoan`.
- Các đoạn SQL ghép chuỗi trong `roiChoHoan`, `hop`, `SQL_HOAN_TRA`, `sqlTinhDoanhThu` và `reports.js` (`dateFormat`) chỉ ghép hằng số hoặc giá trị chọn từ `switch`. Không có đầu vào người dùng nên không có SQL injection.

**`server/middleware/auth.js`:** gộp kiểm quyền thành một hàm `coQuyen`. Hành vi giữ nguyên: chủ quán luôn qua, vai trò khác đọc `pos_permissions.allowed`.

**Đường tiền song song (khuôn K4)**
- `soTienHoan` có trần thêm `daTraSauHoan`. Hàm này dùng cho huỷ đơn, xoá đơn và duyệt hoàn ví cũ.
- Đền bù có trần `tranDon` (`damages.js`).
- `refunds.js` chặn bằng `DON_DA_HOAN_TIEN` ở cả lúc tạo lẫn lúc duyệt.
- Đánh dấu đơn thử chặn bằng `chanDaHoan`.
- Hoàn xong một phần rồi mới huỷ đơn: mình không tìm ra đường nào hoàn hai lần.
- `discount_code_id` do máy chủ đặt (`orders.js` dòng 762), không lấy từ máy khách.

**Dữ liệu khách**
- App KH: `hoan_ngoai` chỉ có `so_tien`, `cach`, `luc`, theo đơn của chính khách.
- Xoá tài khoản khách: số tài khoản bị xoá khỏi `pos_hoan_tien.tai_khoan` và `pos_yeu_cau.du_lieu.tai_khoan`.
- Sao lưu: bản xuất bảng `pos_hoan_tien` có số tài khoản, nhưng chỉ chủ quán xuất được (`backup.js`, dòng 392 và 458).

#### Ghi chú nhỏ — dưới ngưỡng, không xếp là lỗi
- Mọi quản lý đều xem được ảnh biên lai chuyển khoản, kể cả quản lý không phải người duyệt khoản đó. Đây đúng là quyết định C5 (`QUYEN_ANH = ['owner','manager']`), nên không báo.
- Mọi nhân viên đều gọi được `POST /hoan/:id/in` cho bất kỳ khoản hoàn tiền mặt nào. Tờ in có tên khách, lý do, người xin, nhưng không có số tài khoản. Đây là dữ liệu nhân viên vẫn xem được ở đơn, mình không coi là lỗi.

(Ghi chú cuối báo cáo: agent không dùng bộ nhớ, không sửa file trong kho.)

Phiên chính: ghi chú nhỏ thứ nhất ghi thêm ở `## Phát hiện` (mô tả C5 của máy "người duyệt khoản + chủ quán" hẹp hơn vị từ `QUYEN_ANH` thật).

SOÁT BẢO MẬT: ĐẠT

## Nghiệm thu — đếm từng mục (bước 10, phiếu `## Nghiệm thu` + `## Ca thử bắt buộc`; phần giao diện tách sang HOAN-TIEN-2b theo C1)
1. Hoàn tiền mặt / CK có duyệt:
   - nhân viên gửi → Cần duyệt (H1c, H1d) · duyệt bằng PIN / mật khẩu (H5, H6c, H6d) · người gửi chọn người duyệt, người khác không thấy / không duyệt (H4a,
     H4c, H6a, H37f, H37g) · chủ quán thấy hết + làm thẳng (H4b, H4d) · quyền "Duyệt hoàn tiền" (C2: H37a–e)
   - tiền mặt trừ két hôm nay (H1f, H20b) + phiếu chi, in lại "IN LẠI · LẦN n" (H9a–c) — tờ in trên quầy là 2b
   - CK ghi số tài khoản (H7a, H7b) + ảnh biên lai không bắt buộc, gắn một lần, ai được gắn / xem (H8a–f)
   - mọi bước ghi nhật ký (H29b, H18d, H38a–c)
2. Điểm khi hoàn (DIEMHOAN-1): theo tỉ lệ (H10a, H10b, H12b) · không âm (H11b, H11d, H11g, H11h) · một dòng lịch sử điểm (H11c, H11e) · dùng hàm có sẵn
   `diemTruKhiHoan` (đọc `server/hoan/duLieu.js` `thucHien`) · C3 cộng dồn (H11d).
3. Mã giảm (MA-GIAM-2): trả đúng id (H13b, H13c, H15) · một lần, không trả hai lần khi huỷ rồi hoàn / hoàn rồi huỷ (H14a–c).
4. Một giao dịch + chặn đua trong câu ghi (H19, H19b, H16, H17, H18, H18b–d, H38a) · Đối soát ngày có dòng hoàn tiền mặt / CK (H1f, H20a, H22d, Q13a–g).
5. LAM-TRON-1: tổng khách nhận lại (tiền mặt + ví) = đúng số đã trả (H21a–d, H22b, H23).
Ca thử bắt buộc: hoàn một phần / hết / lần 2 chặn (H2a, H3a–d, H14a) · người không được chọn → 403 (H6a) · sai PIN (H5) · điểm đã tiêu → về 0 (H11b) · mã trả
đúng một lượt (H13c, H14b) · đua hai yêu cầu cùng đơn (H16, H17) · K5 huỷ đơn như cũ (H14b, H22b + `npm test -- --day-du` xanh: bài huỷ đơn cũ) · đột biến
VS- + BV- mỗi vế chặn (`dot_bien.py` 130, BẮT 130).
→ 5/5 mục + đủ ca bắt buộc có bằng chứng (phần máy chủ 2a). Phần màn quầy / in / bản mẫu: phiếu HOAN-TIEN-2b (C1).

## Báo cáo 7 mục (bước 10)
```
VIỆC:        HOAN-TIEN-2 (2a) — Hoàn tiền mặt / chuyển khoản / vào tài khoản có duyệt + DIEMHOAN-1 điểm khi hoàn + MA-GIAM-2 trả lượt mã theo id (máy chủ + bất biến + hợp đồng App KH)
ĐÃ SỬA:      server/hoan/{duong,duLieu,tinh}.js (mới) — đường /api/pos/hoan: xin / làm thẳng (PIN), trần tự tính, 3 cách, phiếu chi, ảnh biên lai (gắn + xem một vị từ)
             server/nang_cap/093_hoan_tien.js — bảng pos_hoan_tien + cột yêu cầu; server/index.js — gắn đường
             server/viec/{duLieu,tinh}.js — loại 'hoan_tien' trong Cần duyệt: người được chọn, CHON cho thẻ chờ + "Đã xử lý hôm nay", quyền approve_refund,
               roiChoHoan (nhật ký chỉ dòng đổi thật), hết hiệu lực khi đơn đổi
             server/middleware/auth.js — coQuyen (một vị từ quyền); server/utils/helpers.js — coTaiKhoan
             server/utils/{tienDaTra,diemThat,doiSoat,donApp,donThu,danhDauThu,xoaTaiKhoan}.js, server/routes/{orders,refunds,damages,reports,hoaDon,backup}.js —
               đồng bộ mọi đường ra tiền / điểm / mã / báo cáo (Q13 cách B) / xoá tài khoản / sao lưu với sổ hoàn mới
             cong_cu/gia_lap/bat_bien.js — I1, I8, I19 đọc sổ hoàn; HOP_DONG_API_KH.md — hoan_ngoai (v60); kiem_tra_truoc_khi_giao.js — một dòng (danh sách trắng)
BÀI THỬ:     cong_cu/thu_HOANTIEN2.js 134 ca — gốc eae3188: 10 đạt · 108 hỏng (ĐỎ ở H0 đường chưa có, H1c, H10a, H13b, H22b, H37g …); trước vòng sửa 4: 132 · 2
             (H8f, H37g); sau vá: 134 · 0. 3 bài cũ sửa (thu_CANDUYET2 C1a, thu_NDAPI1 A2, thu_P26c D2b/D2e) — bằng chứng ở bang_chung_do.txt.
             Đột biến 130 (46 VS · 84 BV): BẮT 130, SỐNG 0. npm test -- --day-du: xem ## Kiểm.
ĐÃ RÀ K4:    mọi đường ra tiền của đơn (huỷ, xoá, hoàn ví cũ, đền, đơn thử, App KH, xoá TK, sao lưu, báo cáo, đối soát) → đều đọc sổ hoàn (H22b–H25, H32–H36);
             vị từ "có tài khoản" (grep customer_phone trong server/hoan → 3 chỗ qua cachCua; orders.hoanVi + giaoHang.cachHuyDon ngoài phiếu → ## Phát hiện);
             câu đọc pos_yeu_cau có số TK (grep "FROM pos_yeu_cau" server/ → hop 2 câu đều lọc CHON; làm thẳng không còn NULL); ảnh biên lai gắn + xem một vị từ;
             roiChoHoan 3 nơi gọi (grep "roiChoHoan(" → 3, đã đổi hết).
CHƯA KIỂM:   - Hai người cùng duyệt / cùng bấm trên Turso thật (bài chạy libsql tệp cục bộ một tiến trình; H16 / H17 dùng Promise.all, không móc tất định được).
             - H34 chỉ dò chữ trong backup.js — chưa chạy sao lưu / khôi phục thật.
             - Giao diện quầy, in phiếu chi trên máy in thật, chụp ảnh biên lai trên điện thoại: chưa có (2b).
             - Mốc dò đột biến của việc cũ bị trôi: đếm theo chuỗi, có thể sót (## Phát hiện); không chạy lại bộ đột biến của các việc đó.
             - Dữ liệu thật trên production (đơn cũ hoàn qua refunds.js giữ cách tính cũ — §6.6).
GIT:         23cb9a4f HOAN-TIEN-2: trạng thái vòng sửa 4 — 134 ca, đột biến 130/130, npm 236·0, soát bảo mật ĐẠT, báo cáo 7 mục, bài học
             f1bcccd3 HOAN-TIEN-2: bằng chứng đỏ vòng sửa 4 — 134 ca; gốc 10·108; trước vòng 4 132·2 (H8f, H37g)
BÀI HỌC:     KHOÁ 5 · NGUYÊN TẮC 4 · BỎ 3 — chi tiết ở ## Bài học
```

## Bài học (bước 11)
Gom sự cố: 3 vòng soát KHÔNG ĐẠT (13 + 7 + 5 lỗi) rồi vòng sửa 4; đột biến SỐNG 3 (lần chạy đầu) + 1 (vòng 2); dừng hỏi 2 lần (C1–C3, C4–C5); người gác chặn
(B-MANOI script nhắc tên file được bảo vệ; B-CD-VITRI `cd` kèm chuyển hướng / `git archive | tar -C`; B-PHANTICH heredoc, `$'…'`, chuỗi lệnh dài; B-BIMAT-CHU
`node --check` bài có cụm bí mật; B-CHUONGTRINH vòng `for`; G0-NGOAI ghi file ngoài nháp; CC-LA công cụ bộ nhớ / WrapUp); vượt ngân sách (~1.680 > 1.500).

KHOÁ (thành bài thử / phép kiểm — có ca đỏ trước):
1. Lọc "ai được thấy" bằng CHON phải phủ dòng KHÔNG chọn ai (đường làm thẳng) — ĐÃ LÀM trong phiếu: H37g (đỏ trên c0111a2e) + BV-LAM-THANG-CHON-RONG.
2. Xoá tài khoản phải dò GIÁ TRỊ nhạy cảm trong MỌI bảng — ĐÃ LÀM: H33c (soát vòng 1).
3. Đề xuất ngoài Phạm vi (`tu_chay/cong.js`): phép cổng chạy `kiem_neo` của MỌI `viec/*/dot_bien.py` trên các file PR sửa — neo trôi mà không có tên ở
   `## Phát hiện` thì ĐỎ (vòng này 3/4 rồi ~15 neo trôi lọt hồ sơ). Ca đỏ: PR đổi một dòng là neo của việc cũ, không ghi Phát hiện.
4. Đề xuất ngoài Phạm vi (`kiem_tra_truoc_khi_giao.js` hoặc cổng): mỗi `return loi(` trong hàm chặn mới của PR có một tên đột biến trong `dot_bien.py`
   (soát vòng 1 + 2 cùng nêu). Ca đỏ: thêm một vế chặn không có đột biến.
5. Đề xuất ngoài Phạm vi (`tu_chay/cong.js:322`, nhắc lại KHOÁ 2 của BH-3): A13 quá hạn phải in "QUÁ HẠN <n> s" (khi `status === null` / có `signal`) thay vì
   "đỏ:" rỗng. Số đo của việc này: `--day-du` chạy riêng 1020 s > hạn 900 s trên máy mây. Ca đỏ: lệnh `sleep` vượt hạn → thông báo phải có chữ quá hạn.
   Hạn 900 s chủ quán / chat quyết — máy KHÔNG nới (K8).

NGUYÊN TẮC (đề xuất cho `KHUON_LOI.md` — ngoài Phạm vi, máy không sửa):
1. K4 · Dùng lại một vị từ có sẵn để vá lộ thông tin → đọc MỌI vế của nó (CHON có vế "NULL = ai cũng thấy" mở lại đúng lỗ vừa vá — vòng 2 → vòng 3), và
   rà MỌI đường ra cùng dữ liệu (số TK: thẻ chờ, đã xử lý, ảnh biên lai, nhật ký, thông báo).
2. K1 · Mô tả một vị từ có sẵn trong câu hỏi cho chủ quán phải đọc vị từ đó (máy viết C5 "người duyệt + chủ quán, vị từ QUYEN_ANH" — thật ra QUYEN_ANH gồm
   mọi quản lý; chat chốt theo câu mô tả). Đã ghi `## Phát hiện`.
3. K4/K7 · Biến một câu UPDATE nguyên khối thành "đọc → ghi nhật ký → UPDATE" phải giữ nguyên khối: cùng giao dịch, chỉ ghi nhật ký cho dòng UPDATE đổi thật
   (soát vòng 2 lỗi 4 — H38a).
4. K3 · Đột biến SỐNG sau một vòng sửa là dấu hiệu CODE THỪA (vế HOAN trong câu chung của `dongYeuCauHuy`) — gỡ code thừa rồi dời đột biến, không xoá đột biến.

BỎ:
1. Ghi file nháp nhầm đường dẫn (G0-NGOAI) — gõ nhầm một lần.
2. Chuỗi lệnh `cd … && node … && echo` / vòng `for` bị chặn — đã có luật người gác, làm lại bằng lệnh đơn.
3. Đầu phiên sửa ba bài cũ có cụm bí mật (thu_CANDUYET2 / NDAPI1 / P26c) bằng script python chạy qua bash thay vì Edit — trái luật skill (đã có); các lần
   sau dùng Edit. Nếu lặp lại thì đề xuất người gác soi script python mở file `thu_*.js` có cụm bí mật.

## Kiểm cổng (bước 11.4)
Đứng ở HEAD 23cb9a4f, cây sạch.
- Lần 1 — đúng lệnh skill `node tu_chay/cong.js chay . 68661115^ HEAD viec/HOAN-TIEN-2`, NGUYÊN VĂN:
```
· CẢNH BÁO A16: `cong_cu/thu_ANHO2.js` chạy trên gốc in 39 ca ≠ 53 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
· CẢNH BÁO A16: `cong_cu/thu_BH2.js` chạy trên gốc in 99 ca ≠ 100 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
· CẢNH BÁO A16: `cong_cu/thu_BH3.js` chạy trên gốc in 27 ca ≠ 38 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
· CẢNH BÁO A16: `cong_cu/thu_HOANTIEN2.js` chạy trên gốc in 113 ca ≠ 134 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
· CẢNH BÁO A16: `cong_cu/thu_LAMLAI1.js` chạy trên gốc in 75 ca ≠ 79 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_ANHAPP1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_ANHO2.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_BAO1b.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_BH2.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_BH3.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_DOISOAT1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_DONGOP1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_GIAODIEN2.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_GIAODIEN4.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_GONMENU1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_GONMENU2.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_HD1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_HUYLIEN1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KENH1a.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHO1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHO2b.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHO2c.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_LAMLAI1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_LAMTRON1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_MANKHACH2a.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_NHANMON1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_NHUCAU1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_SAOLUU2.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_TOPPING1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_UUDAI1.js: <N>"
✗ [A16] viec/HOAN-TIEN-2/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_gia_lap.js: <N>"
✗ CỔNG ĐỎ (CHẠY) — 27 lý do
```
  26 dòng ✗ A16 là bài thử của các việc khác do chat ghép main vào nhánh (`d921b620 GOP-HOAN-TIEN-2`, cha thứ hai `62fefec9`) — mốc `68661115^` kéo cả
  chúng vào. Tiền lệ ANH-MON-1 / ANH-MON-2: dùng mốc = chính commit main đã ghép. Máy KHÔNG ghi SỐ CA của bài việc khác vào bằng chứng việc này.
- Lần 2 — `node tu_chay/cong.js chay . 62fefec9 HEAD viec/HOAN-TIEN-2` (mốc = main đã ghép, chỉ phần của việc này), NGUYÊN VĂN:
```
· CẢNH BÁO A16: `cong_cu/thu_HOANTIEN2.js` chạy trên gốc in 118 ca ≠ 134 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:

✗ CỔNG ĐỎ (CHẠY) — 1 lý do
```
  - CẢNH BÁO A16 (118 ≠ 134): đúng dự đoán — trên gốc các khối H8, H13, H22, H33, H38 sập giữa chừng (118 dòng in = 113 ca + 5 dòng sập; bằng chứng ở
    `bang_chung_do.txt`, `SỐ CA … 134`).
  - ✗ A13 KHÔNG phải bộ kiểm đỏ: `tu_chay/cong.js:322` chạy lệnh bằng `spawnSync(..., { timeout: 900000 })`; ĐO bằng đồng hồ (script nháp gọi đúng lệnh
    `bash -c 'node kiem_tra_truoc_khi_giao.js --day-du'` ở cây kho, chạy một mình): **thoát 0 · 1020 s · PASS 236 · FAIL 0 · CẢNH BÁO 2** — 1020 s > 900 s
    nên cổng giết lệnh giữa chừng, đuôi in rỗng (khớp thông báo trống). Cùng hiện tượng BH-3 (trước việc này, mốc f0a7bce: ~19 phút, chưa có đồng hồ).
  - **CỔNG CHƯA ĐẠT trên máy mây này** chỉ vì A13 quá hạn. Máy KHÔNG nới hạn 900 s (K8). Cần chủ quán / chat: chạy cổng ở GitHub Actions (`cong.yml`)
    khi mở PR, hoặc quyết nới hạn.

HEAD ĐÃ KIỂM: 23cb9a4f

**Chat soát thay vòng sửa 4 (17.12 21:55, LUAT §6.5):** đọc diff c0111a2e..23cb9a4f — `xin` làm thẳng ghi `nguoi_duyet_chon = duyetBoi` (chính chủ quán, không
còn dòng trống người duyệt → không lộ số TK ở "Đã xử lý hôm nay"); `duocAnh` MỘT vị từ cho gắn + xem ảnh (QUYEN_ANH owner / manager hoặc người duyệt khoản),
`docAnh` nhận `user` → 403 `KHONG_QUYEN_ANH`; `nguoiDuyetChon` đọc quyền một lần mỗi vai trò; `roiChoHoan` đối số có tên. Đột biến 130/130, đối chứng 134·0. ĐẠT.
Chat ghép main (#243 KENH-1b): xung đột 3 file (kiem_tra giữ cả hai dòng chayBaiThat, doiSoat.js giữ cả hai require, xoaTaiKhoan giữ pos_yeu_cau + pos_kenh_chuyen).
Chạy lại trên bản ghép: thu_HOANTIEN2 134·0 · thu_DOISOAT1 140·0 · thu_KENH1b 109·0 · thu_LAMTRON1 82·0 · thu_LAMLAI1 79·0 · thu_XOATK1 111·0 · thu_HOPDONG_KH 220·0 ·
thu_CANDUYET2 90·0 · thu_P26c 161·0. thu_NDAPI1 82·8 trên máy chat CẢ ở main gốc (môi trường máy chat thiếu gói xử lý ảnh) — để cổng GitHub chạy.
HEAD ĐÃ KIỂM: 96f0dfa5

