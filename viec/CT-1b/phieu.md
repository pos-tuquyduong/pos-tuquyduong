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

**TẠM DỪNG — CHƯA chạy tiếp.** Cùng tin nhắn, chủ quán muốn mở rộng thành KHUÔN CHƯƠNG TRÌNH tuỳ chỉnh (thêm chương trình mới, kiểu combo giảm theo mức, công tắc cộng giá
hạng / cộng điểm, bán tại quầy và / hoặc App, hiện trên App kèm ảnh). Chat soạn phương án, chủ quán chốt, rồi chat sửa phiếu (hoặc mở phiếu mới) trước khi máy làm CT-1b1.
