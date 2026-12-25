# Danh sách thử tay — POS (20.12.2026) · các việc đã gộp 17–19.12

<!-- Chép nguyên văn từ tài liệu Project `claude/DANH_SACH_THU_TAY_20122026.md` (chat chép 23.12 theo BAN-SAO-1 Q7). Mỗi thao tác dưới đây là một kịch bản ứng viên. -->

Thử trên điện thoại / máy quầy SAU khi Render chạy bản mới (main 2be43895). Mỗi việc 1–3 thao tác, chép từ `viec/<MÃ>/trang_thai.md` mục "Thử tay".

## Ưu tiên 1 — đụng tiền, thử trước khai trương
**LAM-TRON-1 · Làm tròn tiền mặt (#242)**
1. Giỏ lẻ (vd 42.750đ), KHÔNG chọn khách → Tiền mặt: thấy "Tiền mặt 43.000đ (làm tròn +250đ · tiền thừa chờ nhận)"; "Đúng tiền" → bill có "Làm tròn (tiền mặt) +250đ", "THANH TOÁN 43.000đ" và ô mã.
2. Cùng giỏ, CHỌN khách có SĐT → Tiền mặt: "(làm tròn +250đ · vào ví khách)" → bill có "Tiền lẻ cộng vào ví +250đ"; mở khách → ví +250đ.
3. Giỏ 42.250đ, không khách → "Tiền mặt 42.000đ (làm tròn −250đ)"; Đối soát ngày → khối "Làm tròn tiền mặt" tăng 250đ.

**LAM-TRON-1b · Mã bill 8 số (#245)**
1. Bán khách lẻ, tiền mặt lẻ (khách đưa 50.000): bill có ô "MÃ NHẬN ĐIỂM", mã "xxxx xxxx", "Nhập mã trong App trước HH:mm dd/mm"; QR chỉ mở trang tải App.
2. Cài đặt › xem trước hoá đơn: khách lẻ in mã 8 số; đơn Flash không có ô mã.
3. App (tài khoản thử) nhập mã bill bước 1: ví + tiền thừa, điểm (×2); nhập lần hai báo đã nhận.

**HOAN-TIEN-2 / 2b · Hoàn tiền 3 cách (#244, #247)**
1. Chủ quán → Đơn → đơn đã thu tiền mặt → "Hoàn tiền" → 25.000, lý do, PIN → "Hoàn ngay": "Đã hoàn 25.000đ tiền mặt"; "In phiếu chi" hai lần → tờ 2 có "IN LẠI · LẦN 2".
2. Nhân viên → cùng đơn → Chuyển khoản (số TK, ngân hàng) → chọn quản lý A → Gửi duyệt. Quản lý A thấy thẻ, quản lý B không thấy. A duyệt → gắn ảnh biên lai.
3. Báo cáo › Hôm nay và Đối soát: dòng "Hoàn trả", "Doanh thu thuần" đúng số vừa hoàn.

**TANG-TAY-1 · Tặng điểm / voucher tay (#250)**
1. Chủ quán → Khách → khách có TK → Tặng → Điểm 10, lý do, PIN → App khách có dòng "+10 · Quán tặng".
2. Quản lý CHƯA bật quyền → Tặng → "Gửi chủ quán duyệt"; chủ quán vào Việc duyệt → điểm vào khách.
3. Cài đặt › "Tặng tay tối đa" = 50 → tặng 60 bị báo vượt trần; Đối soát có khối "Quán tặng".

**MANKHACH-2b · Hoá đơn trên màn khách (#248)**
1. Khách vãng lai, giỏ 42.750 → Tiền mặt → chạm 50.000 → màn khách: "Phải trả 43.000đ", "Làm tròn +250đ", "Khách đưa 50.000đ", "Trả lại 7.000đ"; In → "Cảm ơn" có câu tiền thừa, không mã.
2. Đang thu, thêm món ở quầy → màn khách về giỏ ngay.
3. Khách có TK → "Trừ tài khoản" → màn khách: hoá đơn + "mời nhập PIN", KHÔNG hiện số dư.

**MANKHACH-2c · Khách nhập PIN trên màn khách (#253)**
1. Ghép màn khách, bán cho khách có tiền trong TK, "Trừ tài khoản" → màn khách hiện bàn phím PIN, quầy "Đang chờ khách nhập PIN" → khách gõ PIN → đơn trừ TK, màn khách "Cảm ơn".
2. Lặp bước 1, bấm "Nhập trên máy này" ở quầy → màn khách thôi bàn phím, quầy hiện bàn phím.
3. Lặp bước 1, khách bấm "Huỷ" → quầy về chọn cách trả.

**KENH-1 / 1b · Kênh sàn GrabFood… (#236, #243)**
1. Máy tính: Cài đặt quán › Kênh bán → bật GrabFood (PIN) → bảng giá kênh → "In bảng giá". Ô "Giá riêng" gõ "28.000" → hiện 28.000đ (không thành 28đ).
2. iPhone: Bán hàng → chip GrabFood → 2 món → mã đơn Grab → "Xem trước & In": tờ 1 "Đã thanh toán qua GrabFood", tờ 2 "BILL NỘI BỘ"; nhập lại cùng mã → báo trùng.
3. Báo cáo › "Kênh bán" › Tuần → gõ "Sàn đã chuyển" → lệch hiện ngay; Đối soát › Tuần có thẻ "Sàn chuyển về"; huỷ đơn sàn → tiền mặt két không đổi.

**GIOVANG-1 · Giờ vàng theo món (#249)**
1. Cài đặt › Khuyến mãi › Giờ vàng: tích 2 món, món 1 "% giảm" 20, món 2 "Giá còn lại" thấp hơn giá bán → Lưu → mở lại đúng.
2. Trong khung giờ, bán 1 ly mỗi món: bill đúng giá; khách hạng Vàng không bị trừ thêm.
3. Gõ "Giá còn lại" = giá bán → chữ đỏ; "Áp cho các món đã chọn" → mọi món cùng %.

**DIEM-HESO-2 · Hệ số điểm theo món (#251)**
1. Kho › Món & công thức › một món → "Hệ số điểm" ×3 → Lưu → mở lại vẫn ×3; Cài đặt › Nhật ký có "hệ số điểm 1 → 3".
2. Bán món đó + một món ×1 cho khách CÓ SĐT → điểm tăng đúng (tiền ×1 + tiền ×3 × 3) / số đồng mỗi điểm, làm tròn xuống một lần.
3. Đặt món về ×1 sau khi thử.

## Thêm 21.12 — thử SAU khi gộp
**DOISOAT-XULY-1 · Nút "Đã xử lý" ở Đối soát (PR #255)**
1. Chủ quán → Báo cáo › Đối soát (tháng) → dòng tiền về ĐỎ (khoản chuyển khoản không khớp đơn) → bấm "Đã xử lý" → chọn cách (vd "Đã hoàn cho khách ngoài máy"), gõ ghi chú, PIN → dòng chuyển xuống nhóm xám "ĐÃ XỬ LÝ", ghi "Đã xử lý bởi … lúc …".
2. Bấm "Mở lại" trên dòng đó + PIN → dòng đỏ lại.
3. Đăng nhập quản lý / nhân viên → không thấy hai nút này.

**DIEM-HESO-3 · Hệ số điểm lẻ + đợt nhân điểm**
1. Cài đặt › Đợt giảm giá: bấm "+ Đợt nhân điểm", chọn ×1,5, bấm "+ Tất cả món", Lưu → danh sách ghi "Nhân điểm".
2. Kho › Món: chọn một món, đổi Hệ số điểm sang ×2,5 → dưới ô hiện "1 ly … × 2,5 ÷ 10.000đ = N điểm". Thử xong đặt lại ×1.
3. Bán một ly món ×1,5 cho khách có SĐT, in bill → tên món có "×1,5" ở cả hai liên. Thử xong tắt đợt.

## Ưu tiên 2
**DONVI-1a · Hộ kinh doanh (#252)** — chưa bật hộ 2 thật (chờ Thuế phường)
1. Cài đặt › Thông tin quán › hộp Hộ kinh doanh: "Hộ 1" đúng tên / MST, KHÔNG có ô khung giờ.
2. (Chỉ thử trên Replit / máy thử) Thêm hộ 2 + PIN → hiện ô Khung giờ… Thử xong xoá lịch / tắt hộ 2.
3. Lúc hộ 2 đang bán, trả QR → báo "Hộ kinh doanh đang bán chưa cài tài khoản…"; tiền mặt bình thường.

**KHOIPHUC-1 / 1b · Khôi phục sổ tiền (#246, #254)**
1. Máy ĐANG BÁN: Cài đặt › Sao lưu & Khôi phục › "Khôi phục từ file Excel" → báo "chỉ khôi phục vào máy trống", không ô PIN.
2. Máy TRỐNG (Replit): chọn cùng tệp → khung "Tệp có sổ tiền" (ngày, số đơn, tổng ví, tổng điểm) đọc trọn trên điện thoại; Huỷ → không ghi gì.
3. Máy trống: "Khôi phục sổ tiền vào máy trống" → ô PIN nổi trên khung, không bị bàn phím che → PIN → báo xong.

**MANKHACH-2a · Quảng cáo màn khách (#240)**
1. Cài đặt › Màn khách → + Ảnh, + Video (link YouTube) → Lưu.
2. /man-khach trên máy tính bảng: ảnh trọn khung, video tự chạy không tiếng.
3. Quầy thu bằng QR → màn khách đổi sang QR + món + tổng, khung video biến mất.

**KHO-2c · Sửa phiếu nhận kho (#238)**
1. Kho › mở Sửa một phiếu nhận có lô đã dùng → thấy ô giá / hạn / ghi chú + "đã dùng X"; nút Huỷ ẩn.
2. Bấm "Thay cho phiếu cũ" khi đang sửa → không sập.

**BH-3 · Giá hạng trên màn Bán hàng / Kho (#237)**
1. Bán hàng và Kho › Món: dòng giá hạng vừa khung trên điện thoại và máy tính bảng; sửa giá → Lưu → dòng cập nhật.

## Ghi chú chat 23.12 cho BAN-SAO-1
- MANKHACH-2b bước 2 ("thêm món → màn khách về giỏ ngay") và mọi hành vi màn khách sẽ đổi theo việc màn khách mới (giỏ hiện từ món đầu) — kịch bản bám code hiện tại trên main.
- Chữ "Flash" ở LAM-TRON-1b bước 2 nay là "Giờ vàng" (LOI-NHO-1).
