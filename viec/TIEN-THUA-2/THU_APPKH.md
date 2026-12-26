# Thư POS → App KH (TIEN-THUA-2) — chat sửa / gửi, máy không gửi

Chủ quán chốt 23–24.12: ở quầy, khách trả tiền mặt mà quầy **không đủ tiền trả lại** → nhân viên bấm một nút (khách đồng ý), phần thừa (tối đa 50.000đ,
chủ quán đổi ở Cài đặt POS) khách để lại:
- khách có tài khoản: vào ví ngay lúc bán;
- khách vãng lai: bill in mã 8 số — nhập trong App trong **7 ngày** (Cài đặt POS) nhận **cả điểm lẫn tiền**; quá hạn thành của quán.

POS đã làm (hợp đồng `HOP_DONG_API_KH.md` "Ghi chú v72" — `PHIEN_BAN: 72`, số ghép sau main 67d653cb3: SUA-TIEN-1 v67, KHOA-KH-1 v68, CT-1b v69, KH-THEM-TT-1 v70, FACEID-1 v71):

1. **Không cửa mới, không mã lỗi mới, không xoá / đổi tên trường.** App bản đang chạy chạy nguyên.
2. `POST /nhap-ma-bill` — hình dạng trả lời GIỮ NGUYÊN:
   - `tien_thua` nay gồm cả số khách để lại (vd 40000);
   - `het_han_luc` = hạn của mã đó — đơn bấm nút: 7 ngày kể từ lúc bán (đơn thường vẫn 24 giờ như cũ);
   - quá hạn → 400 `MA_HET_HAN` như cũ; nhận một lần, hai người cùng nhập → một người 409 như cũ.
   `POST /nhan-diem` (sắp bỏ) theo cùng hạn.
3. `GET /vi` — dòng `loai: "tien_thua"` (loại cũ) của đơn bấm nút có `ghi_chu` "Tiền trả lại đơn #<số bill>"; đơn thử bị thu hồi: số âm,
   `ghi_chu` "Thu hồi tiền trả lại đơn thử". Dòng tiền thừa làm tròn giữ "Tiền thừa đơn #<số bill>".
4. `GET /don/:ma` → `hoa_don[]`: đơn bấm nút thêm dòng `loai` `tien_thoi_vi` (khách có tài khoản: "Tiền trả lại vào ví" + số dư ví) hoặc `tien_thoi`
   (khách vãng lai còn hạn: "Tiền trả lại +x đ — nhập mã bill trong App trước HH:mm dd/mm"). App hiện nguyên `trai` / `phai` như mọi dòng.

App cần làm (đề xuất):

- Không bắt buộc gì: App cũ đã hiện đúng số tiền nhận và hạn (đọc `tien_thua`, `het_han_luc` có sẵn).
- Nên: ở màn nhập mã, câu báo thành công nếu `tien_thua` > 0 dùng chữ **"tiền trả lại"** (chủ quán 24.12: mọi chữ khách thấy dùng "tiền trả lại",
  không dùng "tiền thối"); hạn hiện theo `het_han_luc` (có thể là 7 ngày, đừng viết cứng "24 giờ").
- Nếu App có danh sách loại dòng hoá đơn (lọc `loai` lạ): thêm `tien_thoi_vi`, `tien_thoi` vào danh sách hiện.
- KHÔNG tự tính tiền / điểm ở App: chỉ hiện số máy chủ trả.
