# COMBO-1b — Quầy bán combo: Cài đặt combo, chọn combo ở Bán hàng, giỏ / bill / tem / màn khách một dòng

<!-- Chat POS bàn 53 soạn 26.12.2026. Máy chủ COMBO-1a đã gộp (#276). Chủ quán duyệt hành vi 22–26.12 (bản chạy thử 3.1, 12 câu chốt; kế hoạch COMBO-1 duyệt 26.12 04:45).
     Model: **Opus**. CHẠY THẲNG tới hết, không dừng chờ duyệt kế hoạch (đường tiền đã khoá ở 1a; việc này gọi vào). Chủ quán chốt ẢNH rồi chat mới gộp. -->

**Đọc trước:** `viec/COMBO-1/phieu.md` (mục "Chủ quán duyệt kế hoạch" cuối file), `viec/COMBO-1/ke_hoach.md` mục 3–5, 7–9, `viec/COMBO-1/trang_thai.md` (Phát hiện của lượt 1a + mục "Chat ghép main"),
`server/utils/combo.js`, `ban_mau_pos/DAC_TA.md`.

## Hành vi đã duyệt — chép từ bản chạy thử 3.1 (bản sao: `viec/COMBO-1b/ban_chay_thu_3_1.html` — mở xem hành vi, KHÔNG chép mã; màn ⑤ Làm lại đã có thật)

### A. Cài đặt › Chương trình (mở rộng `client/src/pages/CaiDat/ChuongTrinh.jsx`, không làm màn thứ hai)
1. Danh sách chung mọi chương trình: ảnh, tên, mô tả, nhãn kiểu ("Combo" / "Ưu đãi theo người"), nhãn kênh, "Không thời hạn" hoặc "Đến <ngày>", Bật / Tắt.
2. Đầu form chọn **Kiểu**: Ưu đãi theo người · Combo. Chọn Combo thì phần dưới đổi thành "Món trong combo"; các phần chung (ảnh bắt buộc khi bật, tên, mô tả, thời hạn, bán ở đâu, 3 công tắc
   Cộng giảm hạng kèm ô % từng hạng · Tích điểm · Cho dùng voucher tiền, Đang bật) giữ y như đang có.
3. **Món trong combo:** mỗi ô một khối: tên ô · "Món mặc định" (món + cỡ) · "Món được đổi · tiền chênh (0 = miễn phí)": từng dòng món + cỡ + ô tiền + nút ✕ · "＋ Thêm món được đổi…" (chỉ liệt kê món chưa có
   trong ô). Không có món đổi: ghi "Không thêm món nào = ô này cố định, khách không đổi được". Có nút thêm ô / bỏ ô.
4. **Cách giảm** (3 nút): Giá combo cố định · Giảm % · Giảm số tiền, tính trên bộ món mặc định. Máy chủ chỉ lưu MỘT số `gia` → màn quy về giá ngay lúc nhập và hiện "Bộ mặc định: gốc 70.000đ → combo **59.000đ**";
   lưu gửi `gia`. Mở lại form thì hiện ở "Giá combo cố định". Đổi giá món sau này không tự đổi giá combo (ghi một câu nhỏ dưới ô).
5. **Mua kèm:** chọn tối đa 10 món gợi ý; ghi rõ "tính giá thường như món lẻ".
6. Lỗi máy chủ (`CHUONG_TRINH_SAI`…) hiện nguyên câu, đúng chỗ.

### B. Màn Bán hàng
1. Hàng nhóm món có thêm ô **Combo** (chỉ khi có combo đang chạy ở quầy — `/dang-chay` khoá `combo`). Trong nhóm: mỗi combo một ô có ảnh, tên, món mặc định nối bằng " + ", giá lẻ gạch ngang (chỉ khi
   `gia_le` > `gia`) và giá combo. `het_hang` → mờ, ghi "Hết hàng", không bấm được.
2. Bấm combo → khung chọn (dùng lại `KhungChonMon` / khuôn chọn món có sẵn): mỗi ô một hàng nút, món mặc định chọn sẵn ghi "mặc định", món đổi ghi "+10.000đ" hoặc "đổi miễn phí"; ô không có món đổi ghi "(cố định)".
   Dưới món đã chọn: topping của CHÍNH món đó, giá topping thường, giới hạn `topping_toi_da_phan`. Có ghi chú, số lượng.
3. Dòng nền xanh dưới cùng: "Combo 59.000đ + chênh 10.000đ − hạng Vàng 5% → 65.550đ". Số lấy từ `tinh-thu`, màn KHÔNG tự tính tiền.
4. **Mua kèm:** hàng nút "＋ <món> <giá>"; bấm là thêm món lẻ thường vào giỏ (không nằm trong combo).
5. **Giỏ: combo là MỘT dòng** (tên, số lượng, giá) + dòng nhỏ các món bên trong, món đã đổi, chênh, topping. Bấm vào sửa lại được. Cùng combo cùng lựa chọn thì cộng số lượng.
6. **Voucher (4c):** đã chọn mã / voucher % rồi mới thêm combo → giỏ TỰ GỠ và báo rõ gỡ mã nào, vì sao (dùng câu máy chủ `COMBO_CHI_VOUCHER_TIEN`). Voucher tiền hợp lệ giữ nguyên. Voucher bị gỡ không bị tính là đã dùng.
7. Đơn chương trình theo người đang mở thì không thêm được combo (`COMBO_KHONG_GOP`): báo nguyên câu máy chủ.

### C. Bill, tem, màn khách, Lịch sử đơn
1. Bill: MỘT dòng combo (tên, SL, giá) + các món bên trong thụt vào, chênh, topping. Đọc `combo[]` + `combo_so` máy chủ đã trả. Combo tắt điểm → dòng `ct_khong_diem` ngay dưới dòng combo.
2. In lại có "IN LẠI · LẦN n"; chữ lúc bán, không theo tên combo hôm nay.
3. Tem ly: mỗi ly nước bên trong một tem như món lẻ, thêm chữ nhỏ tên combo. Món không cần tem thì không in (luật tem đang có).
4. Màn khách, Lịch sử đơn (`mon_tom`, số món), thông báo sau thu: combo là một dòng có món bên trong.
5. **Làm lại:** màn Làm lại hiện từng món, món trong combo có nhãn "trong combo". **Hoàn / huỷ chỉ theo cả combo:** màn hoàn / đền KHÔNG mời chọn riêng một món trong combo.
6. Báo cáo › Sản phẩm: món có x > 0 ly bán trong combo ghi nhỏ "gồm x ly bán trong combo, tính theo phần chia".

### D. Vá máy chủ nhỏ (Phát hiện của 1a — chỉ hai điều này)
1. Chụp giá lẻ `le` từng ô vào `combo_chup` lúc tạo phiên, chốt phiên chia theo bản chụp: đổi giá món khi khách đang quét QR không làm lệch hay chặn đơn đã trả. Phiên cũ không có `le` → chạy như hôm nay. Ca thử + đột biến.
2. Báo giá mềm cho giỏ có combo khi có mã % trong Giờ vàng / hai voucher %: gỡ như câu 6 mục B, không trả 400 cứng ở `tinh-thu`.

## Nghiệm thu
- Sửa `ban_mau_pos` TRƯỚC (bản vẽ đã chốt, chủ quán đã duyệt phần combo ở bản chạy thử 3.1), `bash ban_mau_pos/chay_thu.sh` không giảm phép, rồi mới sửa mã thật.
- Bài thử đỏ trên gốc → xanh; đột biến VS- + BV- mỗi chỗ vá, có đối chứng. Ca bắt buộc: giỏ gửi đúng dạng `{ combo_id, quantity, note, chon: [{ o, product_id, co, topping }] }` và KHÔNG gửi tiền;
  tự gỡ voucher; bill một dòng; tem đủ ly; đơn thường / chương trình theo người / gói / đơn sàn hiện y như cũ (K5).
- Bản sao toàn hệ: thêm một kịch bản combo trên trình duyệt (tạo combo → bán tiền mặt → bán QR → làm lại một món → huỷ), số khớp quầy · bill · Đối soát.
- Ảnh màn thật 390 + 1024: danh sách, form combo, nhóm Combo, khung chọn, giỏ, báo gỡ voucher, bill, tem → `viec/COMBO-1b/anh/`, mục `## Ảnh để chủ quán chốt` trong `trang_thai.md`.
- `npm test -- --day-du`, `node tu_chay/cong.js chay` ĐẠT.

## Phạm vi
- viec/COMBO-1b/**
- client/src/**
- client/dist/**
- server/utils/combo.js
- server/utils/giuCho.js
- server/utils/manKhach.js
- server/utils/donQuay.js
- server/utils/hangDoiIn.js
- server/routes/orders.js
- server/routes/hoaDon.js
- server/routes/reports.js
- server/kho/lamLai.js
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/chay_thu.sh
- ban_mau_pos/thu/thu_combo.js
- cong_cu/thu_*.js
- cong_cu/khop/**
- cong_cu/ban_sao/**
- kiem_tra_truoc_khi_giao.js

## Việc song song
- **CONG-HO-1** (`giuCho.js`, `settings.js`), **DONVI-1b** (màu quầy, dòng hộ trên bill — sẽ mở sau), **KHACH-TQ-1** (tab Khách), **LICH-HO-2** (lịch hộ). Chat xếp thứ tự gộp.
- Chat chỉ gộp 1b CÙNG ĐỢT với COMBO-1c (App KH) — nếu không, đơn combo hiện trong App thành từng món giá chia lẻ. Trong 1b KHÔNG đổi `/api/kh`.

## Đổi cấu trúc DB
không (thêm khoá trong JSON `combo_chup`).

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- Không tính tiền ở màn hình; không gửi giá / chênh lên máy chủ. Không đổi luật chia tiền, luật voucher của 1a. Không đổi `/api/kh`, không đụng đường đơn sàn (COMBO-1d).
- Chỉ push `git push -u origin viec/COMBO-1b`. Không đụng `main`, không merge, không tạo PR.

## Chủ quán xem ảnh — 26.12.2026 18:58 (trang "Duyệt 26.12 bản 5")
- **CB2 (giỏ, hoá đơn, tem): "Được, làm tiếp phần App".** Ghi chú: "Quan trọng nhất là phải check các phép tính, logic. Dữ liệu rất quan trọng."
- **CB1 (màn cài combo, màn chọn combo): CHƯA CHỌN** → chat hỏi lại; chưa có câu trả lời thì CHƯA gộp.
- Chat soát phần tiền 26.12 19:0x (đọc `combo.js`, phần đổi của `orders.js`, `hoaDon.js`, `manKhach.js`, `donQuay.js`, `combo.js` màn quầy): không thấy lỗi tính. Phép chia giá thử bằng công thức viết riêng: 300.000 bộ giá, sai 0;
  mở combo + đổi giá món giữa chừng: 20.000 đơn, sai 0. `thu_COMBO1a` 79 / 79, `thu_COMBO1b` 88 / 88. CÒN: trọng tài `cong_cu/khop` chưa biết combo → làm ở COMBO-1c mục C; chat chưa đọc hết phần màn (`KhungCombo.jsx`, `FormCombo.jsx`, `Orders.jsx`).
