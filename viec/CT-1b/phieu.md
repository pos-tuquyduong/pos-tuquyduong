# CT-1b — Đơn chương trình đặc biệt ở quầy (Học sinh giỏi, Sinh nhật…): nút riêng mỗi chương trình, món đầu = món người được miễn, bill riêng, không tích điểm

<!-- Chat POS bàn 52 soạn 21.12.2026. Chủ quán duyệt HÀNH VI qua bản chạy thử https://claude.ai/artifact/6Y5qgQ3NuWPrSvmtYYnwoX (5 bước) + ảnh bill
     `Bill_thuong_va_Hoc_sinh_gioi.png` ("Ok" 20.12) + ảnh `Cai_dat_hoa_don_chuong_trinh.png`; câu (e) qua trang https://claude.ai/artifact/93JZG5yebKLdLbY6iTy8Qt.
     Trả lời 20–21.12: "món đầu tiên nên là món cho học sinh cho dễ… số lượng món đầu tiên chọn tương ứng với số lượng món trong cài đặt" · "không tích điểm" ·
     "e: A" · "Đồng ý cả 5" (a b c d f). Nền CT-1a: bảng pos_chuong_trinh (bước 017), routes/chuong-trinh.js, pages/CaiDat/ChuongTrinh.jsx, GET /api/kh/chuong-trinh.
     Việc TIỀN → **CHỜ DUYỆT KẾ HOẠCH** + Bảng tình huống lỗi (luật chủ quán 19.12). Model: **Opus**. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG. Kế hoạch PHẢI có mục **"Bảng tình huống lỗi"** (dưới) — mỗi dòng: chuyện gì xảy ra · máy xử lý
thế nào · ca thử nào khoá · đột biến nào bắt. Kế hoạch đọc `QUYET_DINH_CHU_QUAN.md` trước; chỗ chủ quán chưa chốt → đề xuất 1 phương án + ghi rõ để chủ quán duyệt cùng kế hoạch.

## Chủ quán đã chốt (LUẬT — không hỏi lại)
1. **Một nút riêng cho MỖI chương trình đang bật** ở màn Bán hàng ("Đơn Học sinh giỏi", "Đơn Sinh nhật"…; chỉ chương trình `dang_bat` và trong thời gian chạy).
   Bấm → hỏi "Đã xem <giấy tờ>?" → áp dụng cho giỏ đang làm. Bấm lại → bỏ chương trình (giỏ về giá thường).
2. **Khuôn chung cho mọi chương trình** (Cài đặt › Chương trình đặc biệt): miễn mấy món · **món được miễn (theo nhóm hoặc từng món — ô MỚI)** · giá tối đa món miễn ·
   **MỘT ô "Giảm % các món còn lại (sau món miễn)"** (câu e = A: gộp `giam_ca_don_pt` + `giam_con_lai_pt`; Sinh nhật = miễn 0 + giảm 50% = giảm 50% cả đơn) ·
   **tên người được miễn** (ô mới, vd "Học sinh") · **giấy tờ cần xem** (ô mới, vd "giấy khen"). Ô cũ giữ trong DB (chỉ THÊM), dữ liệu cũ chuyển sang ô mới ở bước nâng cấp.
3. **Món chọn ĐẦU TIÊN = món của người được miễn**, đúng số món cài đặt. Giỏ chia 2 phần "Học sinh — miễn N món" / "Người đi cùng — giảm X%".
   Lúc chưa đủ món của người được miễn, thực đơn chỉ cho bấm món hợp lệ (đúng nhóm / món, ≤ giá tối đa). Món đầu không hợp lệ → nhãn đỏ, KHOÁ Thanh toán,
   nút "↑ Món học sinh" đưa món hợp lệ lên đầu. Xoá món của người được miễn → món kế tiếp lên thay (nếu hợp lệ).
4. **Không tích điểm** cho đơn chương trình (cả mã bill nhận điểm). **Không bắt buộc SĐT**; có SĐT thì đếm lượt theo kỳ (`gioi_han_ky` / `gioi_han_so`) và CHẶN khi hết lượt.
5. **(a)** Một đơn MỘT ưu đãi: đơn chương trình không cộng giá hạng, mã giảm, voucher, Giờ vàng, đợt giảm giá. **(b)** Hoàn tiền = số khách ĐÃ TRẢ từng món; món miễn
   hoàn 0đ. **(c)** Đối soát mỗi chương trình một dòng (số đơn, tổng đã miễn / giảm) theo ngày / tuần / tháng. **(d)** Chỉ tại quán — App KH KHÔNG đặt đơn chương trình
   (App vẫn chỉ đọc `GET /chuong-trinh` như CT-1a). **(f)** Người được miễn đi MỘT MÌNH gọi 2 món: món đầu miễn, món thứ 2 giảm X% như người đi cùng, không hỏi thêm.
6. **Bill** (chủ quán "Ok" 20.12 trên ảnh mẫu — ảnh không có trong kho, mô tả dưới đây LÀ bản chốt; cả 2 liên): ô "CHƯƠNG TRÌNH: …" + "Đã xem <giấy tờ> · NV <tên>" dưới tên khách; tiêu đề món
   "HỌC SINH — MIỄN 1 MÓN" (giá gạch → 0đ) và "NGƯỜI ĐI CÙNG — GIẢM 50%" (giá gạch → giá giảm, như dòng giá hạng); phần tiền: Giá gốc → 2 dòng chương trình → TỔNG;
   KHÔNG in khối điểm / ô mã nhận điểm, in "ĐƠN CHƯƠNG TRÌNH — KHÔNG TÍCH ĐIỂM" (ô mã TIỀN THỪA vẫn in khi có). Sinh nhật: một tiêu đề "GIẢM 50% CẢ ĐƠN".
7. **Cài đặt › In bill & tem › Hoá đơn** thêm nhóm "Chương trình đặc biệt" (theo ảnh mẫu chủ quán xem 20.12 — mô tả dưới đây là bản chốt): 8 dòng chữ sửa được với biến {ten_ct} {nguoi} {so}
   {pt} {giay_to} {nv}; ẩn được CHỈ "Đã xem giấy tờ" và "Không tích điểm"; ô chương trình, tiêu đề món, dòng tiền luôn in (đưa vào `KHONG_AN`).

## Nghiệm thu
1. Mọi số tiền do MÁY CHỦ tính (giá món tự tra, miễn / giảm theo cài đặt chương trình lúc TẠO phiên / đơn) — màn hình chỉ gửi `chuong_trinh_id` + giỏ + "đã xem giấy tờ".
   Cùng một hàm cho đơn tiền mặt (`POST /orders`) và mọi phiên thanh toán (chuyển khoản / trừ tài khoản / màn khách). Dùng lại `server/utils/uuDai.js` (đã có `mot_mon`) — không chép công thức.
2. Thứ tự "món đầu = món người được miễn" khoá ở máy chủ: N dòng đầu của giỏ (theo số lượng, kể cả 1 dòng số lượng 2) phải hợp lệ; sai → từ chối mã lỗi riêng (vd `CT_MON_DAU_KHONG_HOP_LE`).
3. Đếm lượt theo SĐT + kỳ trong CÙNG giao dịch ghi đơn (điều kiện chặn đua viết trong câu ghi, kiểm `changes`); huỷ đơn trả lại lượt (kế hoạch đề xuất), hoàn một phần không trả lượt.
4. Đơn chương trình: 0 điểm ở mọi đường (đơn quầy, phiên, nhập mã bill, bất biến I8, `diem_du_kien` nếu có); lệch → Đối soát đỏ.
5. Hoàn / huỷ / đền: trần hoàn từng món = số đã trả của món đó (hàm chung tính đã trả — không viết công thức mới); món miễn 0đ.
6. Đối soát: một dòng mỗi chương trình (ngày / tuần / tháng); tổng đơn chương trình khớp sổ (đưa vào bộ phép Đối soát, không thêm SQL ngoài trần).
7. Nút chương trình ở màn Bán hàng + giỏ 2 phần + khoá Thanh toán đúng bản chạy thử; vừa khít điện thoại / máy tính bảng / máy tính. **Sửa bản mẫu `ban_mau_pos/` + `DAC_TA.md`
   TRƯỚC** (chủ quán đã duyệt hành vi qua bản chạy thử — đây là sự cho phép sửa bản mẫu), `bash ban_mau_pos/chay_thu.sh` không giảm số phép, rồi mới sửa mã thật.
8. Cài đặt › Chương trình: thêm 3 ô mới, gộp 2 ô % thành 1; ghi Nhật ký Cài đặt như cũ. Cài đặt hoá đơn: nhóm chữ mới (mục 7 luật trên).
9. `/api/kh`: KHÔNG đổi (App không đặt đơn chương trình). Nếu kế hoạch thấy phải đổi trường của `GET /chuong-trinh` → tăng PHIEN_BAN + thư App KH (chat viết).
10. Ghi chú thử tay: 1–3 thao tác cho chủ quán trên điện thoại.

## Bảng tình huống lỗi phải giả lập (tối thiểu — kế hoạch thêm nếu thấy)
- Màn hình gửi giá / % / số món miễn tự tính, hoặc gửi `chuong_trinh_id` của chương trình ĐANG TẮT / hết hạn / đã xoá → máy chủ bỏ qua số màn hình, từ chối chương trình không hợp lệ.
- Chủ quán sửa / tắt chương trình GIỮA lúc phiên thanh toán đang chờ (phiên tạo trước, chốt sau).
- Món đầu sai nhóm / quá giá tối đa; giỏ chỉ 1 món; 1 dòng số lượng 2 (miễn 1); miễn 2 món mà chỉ có 1 món hợp lệ; topping / cỡ ly trên món miễn (kế hoạch đề xuất: topping tính tiền, cỡ lớn miễn tới giá tối đa).
- Đơn chương trình + mã giảm / voucher / khách hạng Vàng / Giờ vàng / đợt giảm giá đang chạy → chỉ chương trình (a).
- Làm tròn tiền mặt, tiền thừa vào ví, trả tài khoản một phần + tiền mặt trên đơn chương trình → số tay (phân số lẻ khi giảm 50% giá lẻ).
- Hết lượt theo SĐT; hai quầy cùng dùng lượt cuối của một SĐT (một đơn qua); SĐT có khoảng trắng / định dạng khác; không SĐT.
- Hoàn một phần món người đi cùng; hoàn món miễn (0đ); huỷ cả đơn (trả lượt?); đền món — mọi khoản dùng số ĐÃ TRẢ.
- Nhân viên không quyền: vẫn bán được đơn chương trình (quầy) nhưng không sửa cài đặt chương trình → 403.
- Bấm In hai lần / mất mạng giữa chừng (một giao dịch, không ghi đôi lượt); in lại bill có "IN LẠI · LẦN n" và giữ đúng chữ chương trình.
- Dữ liệu cũ: chương trình CT-1a có `giam_ca_don_pt` > 0 và `giam_con_lai_pt` = 0 → chuyển đúng sang ô gộp; có cả hai > 0 → kế hoạch đề xuất cách an toàn + Phát hiện.
- Sao lưu → khôi phục mang đúng cột mới; đơn chương trình trong file sao lưu khôi phục đúng số tiền / 0 điểm.

## Phạm vi
- viec/CT-1b/**
- server/**
- client/src/pages/**
- client/src/components/**
- client/src/utils/**
- client/dist/**
- ban_mau_pos/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/bat_bien.js
- cong_cu/gia_lap/kich_ban.js
- cong_cu/thu_gia_lap.js
- kiem_tra_truoc_khi_giao.js

- cong_cu/khop/bang_noi.js  (chat ghép main 25.12 — xếp trường chương trình mới cho KHOP-TIEN-2, LUAT §6.7)
- cong_cu/thu_KHOPTIEN2.js  (chat ghép main 25.12 — CHỈ số đếm W15 nếu đổi, LUAT §6.7)
- server/utils/giaHang.js  (chat ghép main 25.12 — chat ghép: giaDong/tienDong có gia_ct)
- cong_cu/thu_DIEMHESO2.js  (chat ghép main 25.12 — PHIEN_BAN 68)
- cong_cu/thu_DIEMHESO3.js  (chat ghép main 25.12 — PHIEN_BAN 68)
- cong_cu/thu_GIOVANG1.js  (chat ghép main 25.12 — PHIEN_BAN 68)
- cong_cu/thu_LOINHO1.js  (chat ghép main 25.12 — PHIEN_BAN 68)
- cong_cu/thu_TANGTAY1.js  (chat ghép main 25.12 — PHIEN_BAN 68)
- client/src/utils/hoaDon.js  (chat 25.12 — vòng sửa sau soát phần ghép)
- client/src/pages/Orders.jsx  (chat 25.12 — vòng sửa sau soát phần ghép)
## Ngân sách
Lớn (~1.000–1.200 dòng gồm bài thử). Kế hoạch được đề xuất chia **CT-1b1** (máy chủ: tính tiền, lượt, điểm 0, hoàn, Đối soát, cài đặt 3 ô + gộp %) /
**CT-1b2** (màn Bán hàng + bản mẫu + bill + Cài đặt hoá đơn) nếu vượt.

## Đổi cấu trúc DB
có — bước số trống kế tiếp: 100 DOISOAT-XULY-1 (đã gộp), 101 DIEM-HESO-3 (PR #256) → **102**; trùng lúc gộp thì chat đánh lại.

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không tính tiền theo số màn hình / App gửi. Không xoá / đổi tên cột DB hay trường `/api/kh` đang dùng.
- Không đổi luật làm tròn tiền mặt, tiền thừa, Giờ vàng, giá hạng cho đơn THƯỜNG. Không thêm đường đặt đơn chương trình cho App KH.
- Không dựng lại thứ bản mẫu đã loại (chọn bàn, popup thanh toán nhiều bước…) — sáu luật thiết kế `CLAUDE.md` §9 giữ nguyên.

## Chủ quán duyệt kế hoạch 03820f6a (22.12.2026 08:21, qua chat POS bàn 52) — LUẬT
Chủ quán: **"Duyệt CT-1b: đồng ý chia 2 phiếu, câu 1 topping miễn luôn (tính trong giá tối đa), đồng ý câu 2–15"**.
- Chia CT-1b1 (máy chủ) / CT-1b2 (màn hình) như kế hoạch mục 1.
- **Q1 ĐỔI:** topping gắn với món của người được miễn cũng được MIỄN; món + topping của phần miễn cộng lại tính trong **giá tối đa** (vượt → khách trả phần vượt, không giảm).
  Topping của món người đi cùng vẫn giảm X% như món đó.
- Q2 – Q15: đồng ý đúng đề xuất trong kế hoạch.

**~~TẠM DỪNG~~ → đã chốt khuôn 22.12 (mục dưới).** Cùng tin nhắn, chủ quán muốn mở rộng thành KHUÔN CHƯƠNG TRÌNH tuỳ chỉnh (thêm chương trình mới, kiểu combo giảm theo mức, công tắc cộng giá
hạng / cộng điểm, bán tại quầy và / hoặc App, hiện trên App kèm ảnh). Chat soạn phương án, chủ quán chốt, rồi chat sửa phiếu (hoặc mở phiếu mới) trước khi máy làm CT-1b1.

## Khuôn chương trình tuỳ chỉnh — chủ quán chốt 22.12.2026 (12:49 · 13:03 · 19:07, qua chat POS bàn 52) — LUẬT
Bản chạy thử chủ quán duyệt: https://claude.ai/artifact/LuAdPcsdfzN17cmEqjk3XN (bản 3.1). Trả lời nguyên văn: "1A · 2A (Phần thời gian nên có cả vĩnh viễn thay vì
phải có ngày hết) · 3A (… bật công tắc lên thì khách hạng vàng ví dụ vẫn được trừ thêm 5%) · 4A · 5A (Combo là 1 set mặc định sẵn … B có thể được thay bằng C bằng D
nhưng phải được set trước) · 7A (Cái nào cũng phải có ảnh … Chương trình bán tại quầy cũng phải có ảnh đại diện) · 8A (Pos làm trước và app theo pos 100% chỉ là
làm giao diện đẹp bắt mắt)" · "9A (… giống như mua combo của mc donald lúc sau mua thêm các loại ăn kèm) · 10A · 11A · 6A" · "12A".

**Khuôn chung (mọi chương trình, một danh sách ở Cài đặt › Chương trình — dùng lại bảng / màn CT-1a, chỉ THÊM cột):**
1. Kiểu: `nguoi` (Ưu đãi theo người — đúng phần CT-1b đã duyệt ở trên) · `combo` (bộ món giá ưu đãi). Kiểu khác thêm sau vào cùng khuôn.
2. **Ảnh bắt buộc** cho MỌI chương trình (cả chương trình chỉ bán ở quầy) — dùng lại cách tải ảnh nhóm / món (ANH-THE-1: 200 KB, không vào Excel sao lưu). Ảnh hiện
   ở nút chương trình màn Bán hàng, danh sách Cài đặt và App.
3. Thời gian: từ ngày + đến ngày, HOẶC công tắc **"Không thời hạn"** (chạy tới khi tắt).
4. Kênh bán: Chỉ tại quầy · Chỉ trên App · Quầy + App. Kiểu `nguoi` luôn **chỉ tại quầy** (cần xem giấy tờ) — App vẫn HIỆN để khách biết, nhãn "Áp dụng tại quầy".
5. Ba công tắc mỗi chương trình: **Cộng giảm hạng** (bật thì mỗi hạng một ô % riêng của chương trình, vd Vàng 5 %; tính trên giá chương trình + tiền chênh — 10A) ·
   **Tích điểm** · **Cho dùng voucher tiền** (mã / voucher % KHÔNG bao giờ áp lên chương trình — 4A). Học sinh giỏi / Sinh nhật hiện có: mặc định cả ba TẮT
   (= hành vi đã duyệt ở "Chủ quán đã chốt" 4–5a).
6. Món được miễn của kiểu `nguoi`: theo nhóm HOẶC từng món, ≤ giá tối đa (đúng "Chủ quán đã chốt" 2–3; chủ quán hỏi lại 19:07 vì bản chạy thử trước quên vẽ ô này).
7. App KH: trang Ưu đãi hiện MỌI chương trình đang chạy (ảnh, mô tả, thời gian, nhãn kênh). POS làm trước; App theo POS 100 %, chỉ dựng giao diện (8A).

**Kiểu combo — làm ở phiếu COMBO-1 (chat soạn sau khi CT-1b1 gộp); ghi ở đây để CT-1b1 dựng cột / khuôn đúng từ đầu:**
- Combo = bộ ô món; mỗi ô có **món mặc định** + danh sách **món được đổi cài sẵn**, mỗi món đổi có **tiền chênh** (0 = miễn phí) — 5A, 9A. Ô không cài món đổi = cố định.
- Cách giảm: giá cố định / giảm % / giảm số tiền, tính trên bộ mặc định (2A). Combo là MỘT dòng trong giỏ kèm món bên trong; đơn được có thêm món lẻ giá thường (5A).
- **Mua kèm** (12A): mỗi combo có danh sách món gợi ý mua kèm; bấm là thêm vào giỏ như món lẻ, GIÁ THƯỜNG.
- Món trong combo: ghi chú như món lẻ; topping tính riêng theo giá topping thường, ngoài combo (11A).
- Sự cố (6A): **Làm lại** tích được từng món trong combo (luồng LAM-LAI-1: 📦 Đơn → đơn → ↻ Làm lại → tích ly + lý do → 🖨 In phiếu làm lại); **hoàn / huỷ chỉ theo
  CẢ combo** (một dòng, hoàn đúng số khách đã trả cho combo), không chia tiền từng món. Kho trừ theo từng món bên trong.
- Quầy: ô "Combo" có ảnh trên thanh nhóm màn Bán hàng. App: nhóm "Combo" trong Menu, màn chọn món combo dùng lại màn chọn topping / cỡ. Giá luôn do POS tính.

**Việc của CT-1b từ đây:** làm khuôn chung (mục 1–7) + kiểu `nguoi` như kế hoạch đã duyệt. Máy BỔ SUNG kế hoạch (`ke_hoach.md`, mục mới "Khuôn chung — phần thêm"):
cột thêm (`kieu`, `anh`, `khong_thoi_han`, `kenh`, `cong_hang` + % từng hạng, `tich_diem`, `cho_voucher`); cách 3 công tắc chạy với kiểu `nguoi` (mặc định tắt =
hành vi cũ); ảnh bắt buộc (chương trình cũ chưa có ảnh: cho chạy tới khi sửa hay chặn bật lại — đề xuất); cửa `/api/kh/chuong-trinh` thêm trường (ảnh, kiểu, kênh,
hết hạn có thể null) + hợp đồng + PHIEN_BAN; bảng tình huống lỗi cho 3 công tắc + ảnh + không thời hạn. **CHỈ phần thêm chờ duyệt**; phần đã duyệt (03820f6a + Q1 đổi)
giữ nguyên, không hỏi lại.
Phạm vi thêm: `HOP_DONG_API_KH.md`, `server/routes/kh/**`, `cong_cu/thu_HOPDONG_KH.js`, `cong_cu/thu_GIOVANG1.js`, `cong_cu/thu_TANGTAY1.js`, `cong_cu/thu_DIEMHESO2.js`
(ba bài khoá đúng PHIEN_BAN — LUAT §2).

## Món "không cho vào chương trình" — chủ quán chốt 22–23.12 (NCT: A · MT 2A)
- Mỗi món (Kho › Thiết lập › Món & công thức › mở món) có công tắc mới ngay DƯỚI công tắc "Đang bán", chữ đúng như chủ quán đặt:
  **"Không cho vào các chương trình khuyến mãi khác"** (mặc định TẮT).
- Bật: món luôn tính giá thường trong mọi chương trình (Học sinh giỏi, Sinh nhật, combo sau này) — không làm món miễn, không được giảm X%, không chọn được làm món combo.
- Công tắc CHỈ loại món khỏi chương trình. Giờ vàng và đợt giảm giá vẫn theo danh sách món riêng của chúng; giảm theo hạng vẫn áp như cũ.
- Ví dụ chủ quán nêu: set canh cao cấp.
- Demo chính xác chủ quán đã duyệt: https://claude.ai/artifact/9hH3Vjh1i5jmKaftoYrrZq (ảnh 6).
- **Làm ở phiếu nào:** CT-1b1 (chủ quán 23.12 "CT9 … P6 A") — xem mục dưới.

## Chủ quán duyệt phần thêm (kế hoạch mục 9, commit 40d1a9e3) — 23.12.2026, nguyên văn: "CT9: P1–P5 đồng ý, P6 A"
- P1–P5 như đề xuất mục 9.6 (P1 chương trình cũ đang bật chưa ảnh chạy tiếp tới lần sửa kế tiếp · P2 không thời hạn = `ket_thuc` trống · P3 chỉ mã / voucher TIỀN cả đơn ·
  P4 hạng + voucher luôn cộng dồn · P5 mỗi hạng một ô 0–90 %, chưa điền = 0 %).
- **P6 A:** công tắc món "Không cho vào các chương trình khuyến mãi khác" (mục trên) làm LUÔN trong CT-1b1: một cột món (bước nâng cấp chỉ THÊM, mặc định 0), công tắc
  ở form món Kho (dưới "Đang bán"), `tinhChuongTrinh` coi món bật là giá thường (không miễn, không giảm X%, không làm món đầu hợp lệ), màn chọn món miễn / danh sách
  món được miễn bỏ món đó. Kế hoạch bổ sung ngắn (cột, file, ca thử, đột biến "bỏ kiểm cột") ghi vào `ke_hoach.md` mục 10 rồi LÀM TIẾP, không dừng chờ duyệt lại
  (chủ quán đã duyệt hành vi; phần này không đổi tiền ngoài "món đó trả giá thường"). Phạm vi thêm: file form món Kho (`client/src/pages/Kho/**` phần form món) +
  route lưu món của Kho (`server/kho/**` phần món) — chỉ đúng chỗ công tắc.
- Ngân sách: chủ quán biết sẽ vượt trần ~1.200 dòng (chat báo 22.12) — cho phép tới ~1.350 dòng.
- **Chat sửa (số liệu, không phải quyết định):** `PHIEN_BAN` trên main hiện là **66** (LOI-NHO-1 gộp 22.12), không phải 64. Trước khi làm: ghép `origin/main` mới nhất,
  dùng số kế tiếp của main lúc đó (67, hoặc 68 nếu SUA-TIEN-1 gộp trước), sửa MỌI bài đang khoá số cũ (`grep -rn "PHIEN_BAN: 66" cong_cu/` — hiện 5 bài:
  thu_GIOVANG1, thu_TANGTAY1, thu_DIEMHESO2, thu_DIEMHESO3, thu_LOINHO1).

## Chủ quán trả lời câu hỏi lần 3 — 24.12.2026
Nguyên văn chủ quán 24.12 08:11 (trả lời khối chat gửi 07:58): "1. Không có qr nào chờ … 7. Đồng ý cho lùi nhánh … Các ý còn lại đồng ý hết". (khối: "CT: Q1 a, Q2 đồng ý, Q3 đồng ý")
- **Câu 1 = a:** topping là món đã bật "Không cho vào các chương trình khuyến mãi khác" → LUÔN giá thường, kể cả khi nằm trên ly được miễn / giảm.
- **Câu 2:** cho làm vòng sửa 4 (ca thử cho 3 chỗ + 7 lỗi người soát đã cài), rồi soát lần cuối.
- **Câu 3:** giữ làm tròn có lợi cho khách 1đ (A + 3 phần topping vượt 10.000đ → thu 9.999đ).
- **Câu 4:** chat đã đưa nhánh lùi về f47ae3a7, máy đã đẩy 34 commit. Chat thêm lại ghi chú MT2 bị bỏ (máy đã làm theo):

## Chủ quán duyệt dòng chữ phụ dưới công tắc món (MT2) — 23.12.2026 (ghi lại)
Nguyên văn 13:07 (khối "MT2: thêm dòng nhỏ"): "Còn lại đồng ý hết". Ngay dưới công tắc "Không cho vào các chương trình khuyến mãi khác", dòng chữ nhỏ:
**"Giờ vàng, đợt giảm giá và giá hạng vẫn áp bình thường"**. Chỉ là chữ — không đổi hành vi.


## Chat ghép main 196cf8a2f (25.12.2026) — máy làm tiếp cho xanh rồi chat gộp (chủ quán đã cho phép gộp 24.12 21:09)
Main nay có SUA-TIEN-1 (cùng đụng tính tiền), KHOP-TIEN-2 (danh sách trắng bang_noi.js), MANKHACH-3, KHO-IN-2. Commit ghép 881285b77, chat gỡ xung đột thế này:
1. **Một hàm giá dòng:** SUA-TIEN-1 làm `giaHang.tienDong`, CT-1b làm `tienDaTra.giaDongDaTra` — cùng việc. Gộp: `giaHang.giaDong(d)` = Giờ vàng → hạng → `gia_ct ?? unit_price`,
   `tienDong = giaDong × quantity`; `tienDaTra.giaDongDaTra = giaDong` (tên cũ, cùng hàm). `diemThat.js`, `tienDaTra.js` gọi `tienDong`.
2. **% chương trình qua `giamPhanTram`** (luật C1 của chủ quán ở SUA-TIEN-1: "MỘT hàm cho mọi phép %", làm tròn SỐ GIẢM nửa lên): `tinhChuongTrinh` giảm = g − giamPhanTram(g, pt).
   Ca nửa đồng đổi 1đ: 12.345 −50% → 6.172 (trước 6.173). → **4 ca thu_CT1b đỏ: A6, P2, P3, P4** — sửa số mong theo luật C1 (LUAT §6.8: hành vi chủ quán đã duyệt).
3. **`GET /don/:ma` `don_gia` = giá GỐC** (SUA-TIEN-1 P3, chủ quán duyệt) — lấy bản của main; phần giảm chương trình phải nằm trong `giam` / dòng giảm của bill App.
   **Máy kiểm + thêm ca:** đơn chương trình đã trả → `don_gia` gốc, `giam` gồm tiền miễn / giảm chương trình, Σ khớp `tong`.
4. **Hợp đồng `/api/kh`:** SUA-TIEN-1 đã lấy v67 → CT-1b đánh lại **v68** (PHIEN_BAN 68, khối máy đọc, nhật ký, dòng `v68 (CT-1b)`); 6 bài cũ khoá số 67 → 68.
5. **KHOP-TIEN-2 (bang_noi.js) bắt trường chương trình chưa xếp:** `chuong_trinh`, `items[].gia_ct`, `items[].ct_phan`, `order.items[].ct_khong`, `giam_ct`… (thu_KHOPTIEN1 K5,
   thu_KHOPTIEN2 W7 đỏ). Máy xếp từng trường (so với trọng tài khi có số mong; không thì lý do có tên), chỉnh W15 nếu số đếm đổi, ghi SỐ CA.
**Ca khoá chỗ ghép (LUAT §9.6):** (a) điểm + tiền đã trả + đền của dòng chương trình đi qua `tienDong` có `gia_ct` (đột biến bỏ `gia_ct` khỏi giaDong phải BẮT);
(b) ca nửa đồng % chương trình; (c) ca `don_gia` gốc + `giam` có chương trình. Rồi `npm test --day-du`, đột biến, cổng, HEAD ĐÃ KIỂM, push, dừng.
Sau khi ghép: SUATIEN1 58/0 · LOINHO1 46/0 · DIEMHESO2 43/0 · DIEMHESO3 93/0 · GIOVANG1 67/0 · TANGTAY1 57/0 · HOPDONG_KH 225/0 · KHCO2 28/0;
ĐỎ: CT1b 122/4 (mục 2) · KHOPTIEN1 104/2 · KHOPTIEN2 108/1 (mục 5).

## Chat 25.12 — vòng sửa sau soát phần ghép (lỗi nhẹ, LUAT §6.5 vòng sửa trong phiếu)
Phạm vi thêm: client/src/utils/hoaDon.js, client/src/pages/Orders.jsx, cong_cu/gia_lap/bat_bien.js (chú thích). Làm ĐÚNG các lỗi soát nêu ở trang_thai.md mục
"Soát độc lập phần chat ghép": (1) bill + hoa_don[] App vẽ dòng giảm chương trình (tien.giam_ct) và "KHÔNG TÍCH ĐIỂM" khi chương trình tắt điểm — ca Σ dòng hoa_don = tong
(đơn M4) + đột biến; (2) Orders.jsx giá đã trả dùng gia_ct (cùng thứ tự với giaHang.giaDong) — L4 quét thêm client/src; (3) HOP_DONG_API_KH.md:34 v67 → v68;
(rất nhẹ) bỏ export giaDongDaTra không dùng + sửa hai chú thích. Nghi ngờ hoaDon.js:167-172 (dòng bill chương trình) và doiSoat.js:257: ghi Phát hiện cho CT-1b2, không làm.
Rồi dựng client/dist, npm test --day-du, cổng, HEAD ĐÃ KIỂM, push, dừng.
