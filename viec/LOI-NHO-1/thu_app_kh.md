# Thư POS → App KH (LOI-NHO-1) — chat sửa / gửi, máy không gửi

Chủ quán duyệt 22.12: ở mọi nơi khách nhìn thấy, gọi chương trình giảm theo khung giờ là **"Giờ vàng"**, không gọi "Flash sale" nữa.

POS đã làm (hợp đồng `HOP_DONG_API_KH.md`, PHIEN_BAN 66, nhật ký v66):

1. Chỉ đổi CHỮ của ba câu lỗi máy chủ trả. **Mã lỗi giữ nguyên**:
   - `DON_FLASH_KHONG_DIEM` (`POST /nhan-diem`, `POST /nhap-ma-bill`, `ly_do_diem`):
     cũ "Đơn có giảm Flash sale không được cộng điểm." → mới "Đơn có giảm Giờ vàng không được cộng điểm."
   - `VOUCHER_PHAN_TRAM_FLASH` (`POST /gio/bao-gia`): `vouchers_xet[].ly_do`
     cũ "Đang flash sale — chỉ dùng được voucher giảm tiền, không dùng voucher %" → mới "Đang Giờ vàng — chỉ dùng được voucher giảm tiền, không dùng voucher %";
     `voucher_loi[].error` là "Voucher <mã>: " ghép trước câu đó.
   - Mã chung kiểu % (`ma_giam`) lúc Giờ vàng: `ma_giam_loi` `{ code: "MA_KHONG_AP_DUNG", error }` (báo giá và `POST /don`) —
     `error` cũ "Đang flash sale — chỉ dùng được voucher/giảm giá kiểu TIỀN, không dùng kiểu %." → mới "Đang Giờ vàng — chỉ dùng được voucher/giảm giá kiểu TIỀN,
     không dùng kiểu %.". Mã `MA_KHONG_AP_DUNG` không đổi. (Khi phiên thanh toán hỏng vì câu này, App vẫn nhận lời ngắn "vì mã giảm giá không còn dùng được".)
2. Tên trường, tên cửa, mã lỗi có chữ `flash` (vd `giam_flash`, `VOUCHER_PHAN_TRAM_FLASH`, `DON_FLASH_KHONG_DIEM`) **giữ nguyên**. Đây là tên nội bộ, khách không thấy.
3. Dòng giảm trên bill (`GET /don/:ma` → `hoa_don[]`, `loai` `giam_flash`): nếu quán còn để chữ mặc định cũ, `trai` nay ra "Giảm Giờ vàng". Chữ quán tự gõ thì giữ nguyên.
   Số điểm ở `phai` của dòng điểm (`diem_co`…) nay có dấu chấm hàng nghìn từ 1.000 (vd "1.250", trước "1250") — App hiện nguyên `phai`.
4. Không cửa mới, không mã lỗi mới, không thêm / xoá / đổi tên trường. App cũ chạy nguyên: App so `code` thì không đổi gì; App hiện câu máy chủ trả thì tự thấy chữ mới.

App cần làm (đề xuất):

- Tìm trong App các chữ "Flash" / "flash sale" mà khách nhìn thấy (nhãn, banner, câu tự viết sẵn) và đổi thành "Giờ vàng". Không đổi tên trường hay mã khi gọi POS.
- Nếu App có so CHỮ câu lỗi (thay vì so `code`) cho hai mã trên, hãy chuyển sang so `code`.
