# Kết quả thử trên BẢN SAO POS — 21.12.2026 (chat POS bàn 52)

<!-- Chép nguyên văn từ tài liệu Project `claude/KET_QUA_THU_BAN_SAO_21122026.md` (chat chép 23.12 theo BAN-SAO-1 Q7). -->

Bản sao = main e4e55458 (đã có #255) chạy trong máy của chat, kho file riêng, dữ liệu giả (món TRA01…TH01, khách 0901000001–3,
tài khoản thử admin / quanly_a / quanly_b / nhanvien, PIN chủ quán + PIN khách thử). Không đụng quầy thật / Turso. Ảnh: thư mục máy chat `banSao_tools/anh/`.

| Việc | Bước | Kết quả |
|---|---|---|
| LAM-TRON-1 | 1 khách lẻ 32.750 → 33.000 (+250, chờ nhận), bill có dòng làm tròn + ô mã | ĐƯỢC |
| | 2 khách có SĐT → "+250đ vào ví khách", ví 200.000 → 200.250 | ĐƯỢC |
| | 3 giỏ 42.250 → 42.000 (−250); Đối soát khối "Làm tròn tiền mặt" đúng | ĐƯỢC |
| LAM-TRON-1b | 1 bill khách lẻ có mã 8 số "xxxx xxxx" + hạn | ĐƯỢC (phần App: chủ quán thử) |
| HOAN-TIEN-2/2b | 1 chủ quán hoàn 25.000 tiền mặt + PIN; phiếu chi in 2 lần (lan_in = 2) | ĐƯỢC (giấy in thật: chủ quán) |
| | 2 NV gửi hoàn CK → chọn QL A; A thấy thẻ, B không; A duyệt (gõ mật khẩu) + gắn ảnh biên lai | ĐƯỢC |
| | 3 Báo cáo "Hoàn trả −45.000đ", "Doanh thu thuần 62.750đ"; Đối soát XANH | ĐƯỢC |
| TANG-TAY-1 | 1 chủ quán tặng 10 điểm + PIN → điểm 3 → 13, Đối soát khối "Quán tặng" | ĐƯỢC |
| | 2 QL chưa bật quyền → "Gửi chủ quán duyệt" | ĐƯỢC |
| | 3 trần 50 → tặng 60 báo "Mỗi lần tặng tối đa 50 điểm" | ĐƯỢC (báo SAU khi gõ PIN — nhẹ) |
| DIEM-HESO-2 | 1 món ×3 lưu, mở lại đúng; Nhật ký Cài đặt "hệ số điểm 1 → 3" | ĐƯỢC |
| | 2 bán món ×3 (45.000) + món ×1 (35.000) cho khách SĐT → +17 điểm | ĐƯỢC |
| GIOVANG-1 | 1 cài 2 món (−20% / giá còn lại 28.000), lưu, mở lại đúng | ĐƯỢC |
| | 2 bán trong giờ: 36.000 + 28.000 = 64.000 | ĐƯỢC giá — NHƯNG giỏ và bill ghi **"Giảm Flash / Giảm Flash sale"** thay vì "Giờ vàng" |
| | 3 giá còn lại ≥ giá bán → chữ đỏ "không thấp hơn giá bán" | ĐƯỢC |
| KENH-1/1b | 1 bật GrabFood + PIN; giá riêng gõ "28.000" → lưu 28.000đ | ĐƯỢC |
| | 2 đơn Grab: tờ 1 "Đã thanh toán qua GrabFood", tờ 2 "BILL NỘI BỘ"; nhập lại cùng mã → "Mã đơn GrabFood … đã nhập lúc …" | ĐƯỢC |
| MANKHACH-2b | 1 màn khách: Phải trả 42.000, làm tròn −250, khách đưa 50.000, trả lại 8.000 | ĐƯỢC — **sau khi tải lại trang quầy** (xem lỗi 1) |
| | 3 "Trừ tài khoản" → màn khách "Mời nhập PIN", KHÔNG hiện số dư | ĐƯỢC |
| MANKHACH-2c | 1 khách gõ PIN trên màn khách → trừ TK, màn khách "Cảm ơn" | ĐƯỢC |
| KHOIPHUC-1/1b | 1 máy đang bán chọn tệp → "chỉ khôi phục sổ tiền vào máy trống", không ô PIN | ĐƯỢC |

## Lỗi / điểm lệch tìm thấy
1. **Màn khách — quầy không biết vừa ghép** (giao diện, không đụng tiền): ghép xong, ô "Màn khách" ở quầy vẫn ghi "Chưa ghép màn nào" và
   KHÔNG đẩy giỏ / thu tiền sang màn khách cho tới khi tải lại trang quầy hoặc đợi tới 4 phút (`client/src/pages/ManKhach/MaGhep.jsx:10`
   `CHU_KY_LAM_MOI_MS = 4 * 60 * 1000`, chỉ làm mới theo nhịp này). Đề xuất việc nhỏ: khung mã đang mở thì hỏi lại vài giây một lần.
2. **Giờ vàng hiện tên "Flash sale"** ở giỏ ("Giảm Flash") và bill ("Giảm Flash sale"). Đề xuất đổi chữ thành "Giờ vàng".
3. Báo cáo / Chi tiết đơn viết số kiểu "107,750đ" (phẩy) lẫn "107.750đ" (chấm).
4. Báo cáo "Sản phẩm bán chạy" ghi đơn vị "túi" cho nước ép bán theo ly.
5. Tặng điểm vượt trần: báo lỗi sau khi đã gõ PIN (nên báo ngay khi gõ số).
(Ghi chú: máy mới tinh còn gieo hạng "Bạch Kim" mặc định — quầy thật đã cài hạng riêng, không ảnh hưởng.)

(Ghi chú chat 23.12: lỗi 1–5 đã sửa ở LOI-NHO-1, PR #258.)

## Chưa thử trên bản sao
KENH bước 3 (báo cáo kênh tuần), MANKHACH-2c bước 2–3, MANKHACH-2a (video YouTube — máy chat không ra mạng), DONVI-1a, KHOIPHUC bước 2–3
(cần máy trống thứ hai), KHO-2c, BH-3, DOISOAT-XULY-1 (cần dòng tiền về lệch). Chỉ chủ quán làm được: in giấy thật, màn khách trên máy tính bảng
thật, App trên iPhone (nhập mã bill), đơn thử HD0001 trên quầy thật.
