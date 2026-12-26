# COMBO-1c — Bán combo trên App khách (cửa `/api/kh`, hợp đồng v74) + trọng tài tính tiền combo

<!-- Chat POS bàn 53 soạn 26.12.2026 19:10. Chủ quán duyệt 26.12 18:58: "CB2: Được, làm tiếp phần App". Ghi chú của chủ quán: "Quan trọng nhất là phải check các phép tính, logic. Dữ liệu rất quan trọng."
     Model: **Opus**. CHẠY THẲNG tới hết. Đường tiền đã khoá ở COMBO-1a; việc này GỌI VÀO, không viết công thức tiền thứ hai.
     Nhánh này mọc từ `viec/COMBO-1b` (chưa gộp). Cổng ở máy: lấy gốc = `origin/viec/COMBO-1b` thay cho main. Chat ghép và gộp. -->

**Đọc trước:** `viec/COMBO-1/phieu.md` (mục "Chủ quán duyệt kế hoạch"), `viec/COMBO-1/ke_hoach.md` mục 3–9, `viec/COMBO-1b/trang_thai.md` (Phát hiện), `server/utils/combo.js`, `server/utils/donApp.js`,
`server/utils/dongHoaDon.js`, `HOP_DONG_API_KH.md`, `cong_cu/khop/trong_tai.js` + `thu_app_kh.md`.

## Hành vi

### A. Đọc combo
1. App đọc được combo đang chạy có kênh `app` hoặc `ca_hai` (CÙNG vị từ `SQL_DANG_CHAY`). Dạng App KH đề nghị 25.12 (POS chốt tên trong hợp đồng):
   `{ ma, ten, loai: "combo", anh, mo_ta, gia, gia_hang[], gia_le, o: [{ ten, mac_dinh: { ma, co, ten }, doi: [{ ma, co, ten, chenh }] }], mua_kem: [ma], cong_giam_hang, tich_diem, cho_voucher, kenh, han_tu, han_den, het_hang }`.
   `ma` của món = mã App đang dùng ở `/menu` (`unique_id`), KHÔNG lộ id nội bộ. Ảnh vuông theo đường ảnh đang có.
2. **App bản cũ phải chạy y như trước:** `/menu` `data[]` và `/chuong-trinh` `data[]` không được lẫn mục App cũ không hiểu. Đặt combo ở KHOÁ RIÊNG (vd `combo: []` cạnh `data` của `/menu`), ca khoá "bỏ khoá mới ra thì giống từng byte".
3. Trả lời hai câu của App KH ngay trong hợp đồng: (a) CỠ cố định theo từng lựa chọn (mỗi món đổi đã kèm cỡ), khách không đổi cỡ tự do; (b) topping theo `topping_toi_da_phan` chung.

### B. Báo giá và đặt đơn
1. Dòng giỏ: `{ ma: <mã combo>, so_luong, ghi_chu, chon: [{ o, ma, co, topping: [{ ma, so_phan }] }] }`. `donApp.dungItems` dịch sang dạng quầy `{ combo_id, quantity, note, chon: [{ o, sx_product_type, sx_product_id, co, topping }] }`
   rồi đi ĐÚNG đường tạo đơn đang có. Không đọc giá / chênh App gửi. Combo kênh `quay` gửi từ App → `COMBO_KHONG_HOP_LE`.
2. Tồn: món + topping bên trong combo cộng vào CÙNG bảng `can` với món lẻ cùng giỏ. Thiếu → `HET_HANG` nêu mã món thiếu.
3. Voucher / mã (4c): đơn có combo chỉ nhận voucher TIỀN cả đơn, và chỉ khi mọi combo bật công tắc. Báo giá MỀM: tính đúng tổng khi bỏ mã, trả mã nào bị bỏ + lý do nguyên câu. `GET /voucher` / báo giá cho App biết voucher nào không dùng được
   để làm mờ. Voucher bị bỏ KHÔNG bị tính là đã dùng.
4. Trả lời: combo là MỘT dòng `mon[]` có `thanh_phan: [{ ten, co_ten, topping[], chenh }]`; tiền dòng = tổng các dòng máy chủ ghi. Giữ nguyên nghĩa mọi trường cũ của dòng món.
5. `GET /don`, `GET /don/:ma` (`mon[]`, `hoa_don[]`): đơn có combo, CẢ đơn bán ở quầy, hiện một dòng + món bên trong. Dùng lại `gom` của `client/src/utils/hoaDon.js`. App bản cũ gặp đơn combo vẫn vẽ được, không sập.
   Combo tắt điểm có dòng "không tích điểm".
6. Phiên thanh toán QR của App lưu `combo_chup` có `le` như quầy (D1): đổi giá món / sửa combo lúc khách đang quét không làm lệch đơn đã trả.
7. Nơi còn ghi từng món (Phát hiện 1b): đơn App chờ nhận ở quầy (`donApp.js`), đơn giao (`giaoHang.js`), thẻ khách (`customers-v2.js`), bill chờ thu (`don-mo-rong.js`) → một dòng combo, dùng hàm đã có. KHACH-TQ-1 đang sửa tab Khách: nếu đụng
   `customers-v2.js` thì để lại, ghi Phát hiện.
8. Chặn ở máy chủ: đền RIÊNG một món trong combo (`server/routes/damages.js`) → từ chối, câu chỉ sang "Làm lại" (màn quầy đã không mời từ 1b).

### C. KIỂM PHÉP TÍNH VÀ DỮ LIỆU — phần chủ quán coi trọng nhất, không được rút
1. **Trọng tài độc lập biết combo.** `cong_cu/khop/trong_tai.js` hôm nay CHƯA biết combo, nên bộ kiểm "một số tiền mọi nơi" chưa canh được đơn combo. Thêm combo, KHÔNG nạp gì trong `server/`, tính theo quyết định chủ quán:
   phần chia = sàn(giá combo × giá lẻ món mặc định ÷ tổng giá lẻ), phần dư vào ô giá lẻ lớn nhất (bằng nhau → ô trước); cộng chênh vào đúng món; topping giá thường; % hạng riêng của combo; Giờ vàng / đợt giảm không áp vào combo.
2. **Đơn cố định so đủ MỌI nơi** (giỏ, phiên thu, màn khách, đơn đã ghi, hoá đơn, tờ in, sổ ví, sổ điểm, Báo cáo ngày + sản phẩm, Đối soát, báo giá App, đặt đơn App, danh sách + chi tiết đơn App), ít nhất:
   combo trơn · số lượng 3 · món đổi có chênh + topping · hai combo khác nhau + món lẻ · hai dòng CÙNG combo khác lựa chọn · hạng có % riêng · combo tắt cộng hạng · combo tắt điểm lẫn món có điểm · voucher tiền · mã % bị gỡ ·
   trong Giờ vàng · trả bằng tài khoản · trả một phần tài khoản + QR · đơn giao có phí · giá chia lẻ không hết (vd 59.000 cho ba món 35.000 / 25.000 / 10.000).
3. **Ngẫu nhiên:** bộ sinh đơn (`sinh.js`) sinh cả combo; ≥ 500 đơn, in hạt giống để chạy lại.
4. **Sổ sách sau vòng đời:** bán → huỷ, bán → hoàn cả đơn, bán → làm lại một món: tiền, ví, điểm, kho, lượt voucher về đúng; tổng dòng đơn = tổng đơn; `pos_don_combo` khớp `pos_order_items`.
5. **Dữ liệu:** sao lưu rồi khôi phục → đơn combo và cấu hình combo còn nguyên; đơn cũ trước combo đọc ra y như cũ; sửa / tắt / xoá combo không đổi bill, đơn cũ.
6. **Gửi sai cố ý:** App gửi giá giả, chênh âm, thiếu ô, trùng ô, món ngoài ô, số lượng 0 / âm / lẻ, combo tắt, combo hết hạn, `khoa_gui` gửi hai lần → bị chặn hoặc bỏ qua đúng, không sinh hai đơn.
Lệch giữa trọng tài và máy chủ: KHÔNG sửa trọng tài cho khớp. Truy nguyên; lệch thật ở đường tiền 1a thì DỪNG, ghi `## Câu hỏi`.

### D. Hợp đồng
`HOP_DONG_API_KH.md` → `PHIEN_BAN 74` + nhật ký; chỉ THÊM trường. Tiện tay sửa một chữ App KH báo: mục `GET /thong-bao` ghi "v67, xem Ghi chú v67" → v73. Soạn sẵn nội dung thư cho App KH ở `viec/COMBO-1c/thu_app_kh.md` (chat gửi).
Xuất gói mẫu `node cong_cu/khop/chay.js --xuat` chạy được với đơn combo (App KH dùng để kiểm màn của họ).

## Nghiệm thu
- Bài thử đỏ trên gốc → xanh; đột biến VS- + BV- mỗi chỗ vá, có đối chứng. Mỗi mục A–C một ca có tên.
- `thu_COMBO1a`, `thu_COMBO1b`, `thu_KHOPTIEN1`, `thu_KHOPTIEN2`, `thu_HOPDONG_KH` xanh. `npm test -- --day-du`, `node tu_chay/cong.js chay` ĐẠT.
- `trang_thai.md` có bảng "Phép tính đã so": mỗi đơn cố định một dòng, số tính tay và số máy chủ.

## Phạm vi
- viec/COMBO-1c/**
- HOP_DONG_API_KH.md
- server/routes/kh/index.js
- server/routes/chuong-trinh.js
- server/routes/damages.js
- server/routes/don-mo-rong.js
- server/routes/customers-v2.js
- server/routes/hoaDon.js
- server/routes/orders.js
- server/utils/combo.js
- server/utils/diemThat.js
- server/utils/donApp.js
- server/utils/dongHoaDon.js
- server/utils/donQuay.js
- server/utils/giaoHang.js
- server/utils/giuCho.js
- client/src/**
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/khop/**
- cong_cu/gia_lap/bat_bien.js
- cong_cu/ban_sao/**
- kiem_tra_truoc_khi_giao.js

## Việc song song
KHACH-TQ-1 (tab Khách, `customers-v2.js`, `docKhach.js`), DONVI-1b (màu quầy, dòng hộ trên bill). `giuCho.js`, `orders.js` có phần hộ (CONG-HO-1, đã gộp main): giữ nguyên hành vi. Chat xếp thứ tự gộp.

## Đổi cấu trúc DB
không. Thấy cần thì DỪNG, ghi `## Câu hỏi`.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- Không công thức tiền mới ở máy chủ hay màn hình. Không đổi luật chia, luật voucher, luật điểm của 1a. Không xoá / đổi tên trường `/api/kh`. Không đụng đường đơn sàn (COMBO-1d).
- Không ghi số điện thoại, tên khách thật. Chỉ push `git push -u origin viec/COMBO-1c`. Không đụng `main`, không merge, không tạo PR.

## Bổ sung của chat POS (26.12.2026, 22:35)
Sửa lỗi trừ điểm có từ trước (Phát hiện 1 của `trang_thai.md`): đơn vừa có món X trong combo vừa có X bán lẻ, đền X lẻ thì điểm trừ theo cả món trong combo.
- `server/utils/diemThat.js` `tienHoanTinhDiem`: đọc thêm `combo_so`, bỏ dòng có `combo_so` khi dựng `theoMa` (món trong combo không đền riêng được).
- `cong_cu/gia_lap/bat_bien.js` I8: cùng luật đó, để Đối soát không báo oan và tệp sao lưu khôi phục được. CSDL cũ chưa có cột `combo_so` vẫn phải kiểm được.
- Ca thử + đột biến như máy đã viết ở `4ecda6ea`. Không đổi số của đơn không có combo.
